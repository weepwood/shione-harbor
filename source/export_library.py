"""Export an edited Shione library with evaluated modifiers and local axes, Y up."""
import bpy, json, struct
from pathlib import Path

scene = bpy.context.scene
def web(v): return (v[0],v[2],-v[1])

def export_asset(target):
    """Build a single draw mesh per moving part with evaluated normals and linear colour."""
    scene.view_layers[0].update()
    dep=bpy.context.evaluated_depsgraph_get()
    blob=bytearray()
    doc=dict(asset={'version':'2.0','generator':'Shione / Blender '+bpy.app.version_string},
             scene=0,scenes=[{'nodes':[]},{'name':'Distant','nodes':[]}],nodes=[],meshes=[],bufferViews=[],accessors=[])
    def buffer(data,kind,count,component,form,**kwargs):
        while len(blob)%4:blob.append(0)
        i=len(doc['bufferViews'])
        doc['bufferViews'].append(dict(buffer=0,byteLength=len(data),byteOffset=len(blob),target=kind))
        doc['accessors'].append(dict(bufferView=i,componentType=component,count=count,type=form,**kwargs))
        blob.extend(data)
        return i
    def emit(ob, name, scene_index):
        obj=ob.evaluated_get(dep)
        me=obj.to_mesh();me.calc_loop_triangles()
        pts=[];colors=[];norms=[];indices=[];lut={}
        for tri in me.loop_triangles:
            col=me.materials[tri.material_index].diffuse_color
            for k in tri.vertices:
                key=(k,tri.material_index)
                if key not in lut:
                    lut[key]=len(pts);v=me.vertices[k]
                    pts.append(web(v.co));norms.append(web(v.normal));colors.append(tuple(col))
                indices.append(lut[key])
        def vec(arr):return b''.join(struct.pack('<3f',*v) for v in arr)
        p=buffer(vec(pts),34962,len(pts),5126,'VEC3',min=list(map(min,zip(*pts))),max=list(map(max,zip(*pts))))
        n=buffer(vec(norms),34962,len(pts),5126,'VEC3')
        c=buffer(b''.join(struct.pack('<4H',*[round(f*65535) for f in row]) for row in colors),34962,len(pts),5123,'VEC4',normalized=True)
        short=len(pts)<65535
        fmt='H' if short else 'I'
        idx=buffer(struct.pack('<%d%s'%(len(indices),fmt),*indices),34963,len(indices),5123 if short else 5125,'SCALAR')
        elem=dict(attributes={'POSITION':p,'NORMAL':n,'COLOR_0':c},indices=idx)
        doc['scenes'][scene_index]['nodes'].append(len(doc['nodes']))
        doc['nodes'].append(dict(name=name,mesh=len(doc['meshes']),translation=web(ob.location),scale=web((ob.scale.x,ob.scale.y,-ob.scale.z))))
        doc['meshes'].append(dict(name=name,primitives=[elem]))
        obj.to_mesh_clear()
        print(name,len(pts),'vertices',len(indices)//3,'triangles')

    for ob in list(scene.objects):
        if ob.type!='MESH' or ob.get('instance_only'):continue
        emit(ob, ob.name, 0)
        if ob.name == 'Aji':
            # Evaluate a second mesh after subdivision. Never apply changes to the artist's mesh.
            decimate = ob.modifiers.new('Distant shoal', 'DECIMATE')
            try:
                decimate.ratio = 0.125
                decimate.use_collapse_triangulate = True
                dep.update()
                emit(ob, 'AjiFar', 1)
            finally:
                ob.modifiers.remove(decimate)
                dep.update()
    while len(blob)%4:blob.append(0)
    doc['buffers']=[dict(byteLength=len(blob))]
    meta=json.dumps(doc,separators=(',',':')).encode()
    while len(meta)%4:meta+=b' '
    target.write_bytes(struct.pack('<4s4I',b'glTF',2,len(meta)+len(blob)+28,len(meta),0x4e4f534a)+meta+
                       struct.pack('<II',len(blob),0x004e4942)+blob)


if __name__ == '__main__':
    root=Path(__file__).resolve().parents[1]
    (root/'assets').mkdir(exist_ok=True)
    export_asset(root/'assets'/'shione.glb')
