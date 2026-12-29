"""Build the Shione harbour hero meshes with Blender 5.2. Coordinates before xyz() are Y up.
Run with blender --background --factory-startup -P source/build_library.py
"""
import bpy, bmesh, math
from pathlib import Path
from math import pi, tau, sin, cos, sqrt
from mathutils import Vector

ROOT = Path(__file__).resolve().parents[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version = 0
scene = bpy.context.scene
mats = {}
def xyz(v): return (v[0],-v[2],v[1])
def web(v): return (v[0],v[2],-v[1])
def linear(n):
    x=n/255
    return ((x+.055)/1.055)**2.4 if x>.04045 else x/12.92
def material(c):
    if c not in mats:
        m=bpy.data.materials.new('Ink %06x' % c)
        m.diffuse_color=tuple(linear((c>>s)&255) for s in (16,8,0))+(1,)
        m.roughness=.64
        mats[c]=m
    return mats[c]
def collection(name):
    global col
    col=bpy.data.collections.new(name)
    scene.collection.children.link(col)

class Skin:
    def __init__(self):
        self.v=[];self.f=[];self.c=[]
    def poly(self,p,c):
        self.f.append(p);self.c.append(c)
    def shells(self,rows,c,closed=False,cap=True):
        n=len(rows[0]);start=len(self.v)
        for row in rows:self.v.extend(row)
        for i in range(len(rows) if closed else len(rows)-1):
            k=start+i*n
            l=start+((i+1)%len(rows))*n
            for j in range(n):
                b=(j+1)%n
                self.poly((k+j,k+b,l+b,l+j),c(i,j) if callable(c) else c)
        if cap and not closed:
            end=start+n*(len(rows)-1)
            self.poly(tuple(start+j for j in reversed(range(n))),c(0,0) if callable(c) else c)
            self.poly(tuple(end+j for j in range(n)),c(len(rows)-2,0) if callable(c) else c)
    def loft(self,sections,c,n=16,axis='y'):
        rows=[]
        for at,u,v,r,s in sections:
            row=[]
            for j in range(n):
                a=tau*j/n;X=u+r*cos(a);Y=v+s*sin(a)
                row.append((X,at,Y) if axis=='y' else ((X,Y,at) if axis=='z' else (at,X,Y)))
            rows.append(row)
        self.shells(rows,c)
    def orb(self,pos,r,c,n=10):
        x,y,z=pos;u,v,w=r
        sec=[]
        for i in range(1,9):
            a=pi*(i/9-.5)
            sec.append((y+v*sin(a),x,z,u*cos(a),w*cos(a)))
        self.loft(sec,c,n)
    def tube(self,pts,r,c,n=7,loop=False):
        rows=[];last=None
        for k,p in enumerate(pts):
            a=Vector(pts[k-1 if k or loop else 0])
            b=Vector(pts[(k+1)%len(pts) if loop else min(len(pts)-1,k+1)])
            d=(b-a).normalized()
            v=d.orthogonal().normalized() if last is None else (last-d*last.dot(d)).normalized()
            last=v;w=d.cross(v)
            R=r[k] if isinstance(r,list) else r
            rows.append([tuple(Vector(p)+(v*cos(tau*j/n)+w*sin(tau*j/n))*R) for j in range(n)])
        self.shells(rows,c,loop)
    def finish(self,name,at=(0,0,0),subd=1,scale=1):
        mesh=bpy.data.meshes.new(name)
        mesh.from_pydata([xyz(v) for v in self.v],[],self.f)
        colors=list(dict.fromkeys(self.c))
        for c in colors:mesh.materials.append(material(c))
        for p,c in zip(mesh.polygons,self.c):
            p.material_index=colors.index(c);p.use_smooth=True
        bm=bmesh.new();bm.from_mesh(mesh)
        bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
        # Orient every closed island by its signed volume. The bow is deeply concave.
        left=set(bm.faces)
        while left:
            todo=[left.pop()]
            component=[]
            v=0.
            while todo:
                f=todo.pop();component.append(f)
                a=f.verts[0].co
                for j in range(1,len(f.verts)-1):
                    v+=a.dot(f.verts[j].co.cross(f.verts[j+1].co))
                for e in f.edges:
                    for nbr in e.link_faces:
                        if nbr in left:left.remove(nbr);todo.append(nbr)
            if v<0:bmesh.ops.reverse_faces(bm,faces=component)
        bm.to_mesh(mesh);bm.free()
        mesh.update()
        ob=bpy.data.objects.new(name,mesh);col.objects.link(ob);ob.location=xyz(at);ob.scale=(scale,)*3
        if subd:
            mod=ob.modifiers.new('Curvature','SUBSURF')
            mod.levels=mod.render_levels=subd
        return ob

white=0xfffdf2;milk=0xffefcd;ink=0x192e40;blue=0x326885;ochre=0xf5a040;ginger=0xe48431
def launch():
    collection('01  /  Shione maru')
    m=Skin()
    stations=[(-2.547,.704,.789),(-2.508,.769,.79),(-2.384,.858,.773),(-2.06,.942,.744),
        (-1.24,.972,.741),(-.31,.986,.747),(.46,.991,.769),(1.023,.943,.807),
        (1.457,.843,.873),(1.861,.651,.972),(2.27,.399,1.08),(2.594,.092,1.22),(2.66,.023,1.25)]
    # Cross-section runs from keel to outer chine, the rub rail, and the inner coaming.
    profile=[(.035,.02),(.184,.04),(.542,.12),(.674,.208),(.778,.329),
             (.809,.4),(.819,.433),(.866,.486),(.895,.536),(.952,.758),(.96,.774),
             (.963,.789),(.978,.867),(.98,.878),(.989,.92),(1,.934),(1.015,.946),
             (1.018,.986),(.995,1.014),(.959,1.021),(.933,1.009),(.921,.947),(.907,.877),
             (.892,.864),(.803,.858),(.26,.858)]
    paint=[0x0b363f,0x0b4655,0x133a4b,0xb6382a,0xe64628,0xfa7250,0xfdf9e9,0xfdf9e9,0xfaffff,
           0xfafaf0,0x20436a,0x126eb6,0x20436a,0xf9f6dc,0x37414a,0x283847,0x1e3849,0x374c5b,
           0xfffef4,0xfafbee,0xd3deda,0xbaccc9,0x73968f,0xa7bbae,0xa7bbae]
    cross=profile+[(-a,b) for a,b in reversed(profile)]
    colors=paint+[0xa7bbae]+paint[::-1]+[0x19333b]
    def point(st,r,a):
        z,w,h=st
        return (w*r,(h+.55)*a-.55,z*(.813+.187*a))
    rows=[[point(st,r,a) for r,a in cross] for st in stations]
    # Closed stem and transom with support loops.
    m.shells(rows,lambda i,j:colors[j],cap=False)
    for end in [0,len(stations)-1]:
        k=end*len(cross)
        for j in range(len(profile)-1):
            t=k+len(cross)-1-j
            m.poly((k+j,k+j+1,t-1,t),paint[j])
    for f in [-1,1]:
        for R,A,colr in [(.941,.713,0x94a8a8),(.879,.497,0xfff9ea)]:
            m.tube([point(st,f*R,A) for st in stations],.011,colr,6)
        for i in range(10):
            z=-2.01+i*.346
            m.tube([(f*.806,.636,z),(f*.899,.674,z),(f*.92,.75,z)],.019,white,6)
    m.finish('ShioneHull',subd=1)

def tabby():
    collection('02  /  Mugi')
    S=3;O=(-2.23,0,.89)
    def pos(x,y,z):return tuple(v*S+o for v,o in zip((x,y,z),O))
    # Local portrait coordinates stay unscaled for the lid and muzzle projection.
    H=.748
    m=Skin()
    rows=[]
    for h,w,r,z in [(-.157,.036,.046,.092),(-.146,.083,.109,.06),(-.121,.14,.162,.03),
             (-.096,.181,.181,.016),(-.08,.199,.19,.009),(-.069,.205,.192,.007),
             (-.065,.207,.192,.006),(-.057,.21,.193,.005),(-.038,.211,.194,.003),
             (-.029,.209,.195,.002),(-.01,.205,.193,.001),
             (.038,.194,.183,-.002),(.091,.178,.164,-.012),(.134,.144,.132,-.019),
             (.165,.086,.09,-.023),(.175,.039,.049,-.025)]:
        row=[]
        for i in range(48):
            a=i*tau/48
            x=w*cos(a);v=r*sin(a)+z
            if sin(a)>0:
                # Lift cheek pads and nose bridge independently, recess the eye sockets.
                v+=.017*(sin(a)**3)*(cos(a)**2)*4
                v+=.032*math.exp(-((x/.061)**2+((h+.053)/.048)**2))
                v+=.019*math.exp(-(((abs(x)-.044)/.034)**2+((h+.073)/.029)**2))
                v-=.006*math.exp(-(((abs(x)-.09)/.042)**2+((h-.018)/.033)**2))
            row.append((x,h,v))
        rows.append(row)
    m.shells(rows,lambda i,j:milk if i<3 else ochre)
    m.finish('MugiHead',pos(0,.423,.329),2,S*H)
    # Ear rim follows the bowl rather than cutting through the tips.
    m=Skin()
    m.loft([(-.05,-.009,-.008,.087,.07),(.003,.006,0,.083,.055),(.065,.025,-.004,.064,.043),
        (.122,.044,-.011,.037,.031),(.17,.057,-.019,.012,.013),(.173,.059,-.019,.004,.006)],ochre,16)
    m.loft([(-.007,.004,.039,.048,.018),(.032,.019,.036,.053,.019),(.079,.032,.023,.039,.015),
            (.136,.052,.003,.013,.01),(.146,.054,.0,.003,.004)],lambda i,j:0xffbc9c if i==0 else 0xf49787,14)
    for i in range(3):
        x=-.014+.02*i
        m.tube([(x+.018,-.019,.041),(x,.014,.053),(x-.005,.044+.009*i,.051)],[.015,.011,.001],milk,7)
    m.finish('MugiEar',pos(.116*H,.423+.096*H,.329-.025*H),2,S*H)
    # A single continuous skin follows the topline from haunch through withers
    # to the nape, and the lower line from belly to throat.
    m=Skin()
    rows=[]
    for back,top,belly,bottom,width in [
        (-.352,.031,-.35,-.018,.035),(-.338,.098,-.342,-.072,.087),
        (-.288,.146,-.291,-.129,.138),(-.217,.156,-.218,-.134,.155),
        (-.148,.14,-.152,-.091,.139),(-.077,.127,-.068,-.073,.115),
        (.009,.135,.032,-.101,.134),(.081,.151,.128,-.134,.146),
        (.142,.156,.21,-.117,.148),(.171,.157,.277,-.088,.134),
        (.19,.158,.329,-.036,.112),(.201,.161,.358,-.002,.106),
        (.221,.171,.38,.031,.105),(.253,.183,.39,.082,.093),
        (.289,.199,.37,.139,.07),(.32,.198,.355,.17,.039)]:
        row=[]
        for j in range(28):
            a=tau*j/28;u=.5+.5*sin(a)
            row.append((width*cos(a),bottom+(top-bottom)*u,belly+(back-belly)*u))
        rows.append(row)
    m.shells(rows,lambda i,j:milk if (sin((j+.5)*tau/28)<(-.54 if i<8 else -.08)) else ochre)
    m.finish('MugiBody',pos(0,.269,0),2,S)
    for hind in [False,True]:
        m=Skin()
        foot=[(-.214,0,.027,.036,.046),(-.209,0,.028,.051,.063),(-.188,0,.03,.057,.071),
            (-.162,0,.014,.052,.058),(-.144,0,.002,.04,.044)]
        shin=[(-.111,0,0,.032,.037),(-.078,0,0,.035,.04),(-.032,0,0,.046,.05),
            (.018,0,0,.062,.068),(.062,0,0,.061,.069),(.091,0,0,.04,.045),(.101,0,0,.016,.02)]
        thigh=[(-.114,0,0,.031,.037),(-.089,0,0,.038,.041),(-.042,0,0,.059,.072),
            (.003,0,0,.076,.102),(.049,0,0,.077,.105),(.091,0,0,.063,.075),
            (.12,0,0,.037,.047),(.129,0,0,.017,.022)]
        m.loft(foot+(thigh if hind else shin),lambda i,j:milk if i<4 else ochre,18)
        for j in [-1,0,1]:
            m.orb((j*.027,-.19,.081-abs(j)*.009),(.024,.023,.026),milk,10)
            m.orb((j*.026,-.211,.071-abs(j)*.008),(.011,.003,.015),0xed997f,8)
        m.finish('MugiHaunch' if hind else 'MugiPaw',pos(.08,.214,-.207 if hind else .17),1,S)
    m=Skin()
    tail=[]
    for i in range(39):
        s=i/38
        tail.append((.137*s,.608*s-.175*sin(s*pi),-.32*sin(s*pi*.91)-.069*s))
    m.tube(tail,[.038+.003*sin(i*.14)-.006*i/38 if i<37 else (.024 if i==37 else .009) for i in range(39)],
           lambda i,j:milk if i>=31 else (0xbe622d if i%7<3 else ochre),12)
    m.finish('MugiTail',pos(0,.313,-.298),1,S)
    m=Skin()
    m.loft([(-.034,0,0,.015,.015),(-.029,0,0,.029,.029),(-.009,0,0,.037,.037),
            (.004,0,0,.038,.038),(.025,0,0,.031,.031),(.035,0,0,.014,.014)],0xffbe49,20)
    m.tube([(.037*cos(i*tau/24),0,.037*sin(i*tau/24)) for i in range(24)],.0034,0xd5781d,6,True)
    m.orb((0,-.017,.031),(.007,.007,.004),0x57282a)
    m.tube([(0,-.016,.031),(0,-.032,.021)],.0023,0x57282a)
    m.finish('Charm',pos(0,.202,.383),1,S*.74)


def gull():
    collection('03  /  White gull')
    O=(2.45,.0,1.312);S=2.07
    def pos(x,y,z):return tuple(v*S+o for v,o in zip((x,y,z),O))
    m=Skin()
    # Continuous breast/throat. The arc under the jaw remains soft when the head turns.
    rows=[]
    for z0,y0,z1,y1,w in [
        (-.367,.306,-.364,.253,.022),(-.299,.318,-.288,.199,.089),
        (-.214,.322,-.212,.142,.127),(-.13,.331,-.102,.101,.148),
        (-.044,.34,.014,.081,.157),(.016,.342,.126,.096,.154),
        (.048,.349,.196,.14,.132),(.068,.364,.232,.205,.118),
        (.081,.383,.238,.272,.109),(.104,.398,.244,.321,.096),
        (.137,.422,.218,.362,.069)]:
        row=[]
        for j in range(24):
            a=tau*j/24;u=.5+.5*sin(a)
            row.append((w*cos(a),y1+(y0-y1)*u,z1+(z0-z1)*u))
        rows.append(row)
    m.shells(rows,lambda i,j:0xa3b8c8 if i<5 and 1<=j<=10 else white)
    for k in range(-4,5):
        m.loft([(-.482+.016*abs(k),.031*k,.279,.014,.004),(-.459+.012*abs(k),.031*k,.277,.023,.009),
                (-.297,.024*k,.251,.03,.013),(-.169,.013*k,.235,.021,.014)],
               lambda i,j:0xa2b3bc if i==1 and abs(k)>2 else white,9,'z')
    m.finish('TernBody',O,2,S)
    # The folded mantle is shaped like a teardrop following the contour of the flank.
    m=Skin()
    m.loft([(-.399,.071,.297,.016,.011),(-.321,.088,.282,.032,.032),
      (-.221,.101,.26,.045,.068),(-.093,.122,.249,.049,.097),
      (.018,.122,.243,.048,.098),(.081,.113,.233,.041,.076),
      (.119,.107,.24,.021,.035),(.124,.102,.246,.01,.013)],0x98b3cc,18,'z')
    for i in range(5):
        h=.181+.027*i
        x=.137-.002*abs(i-2)
        m.loft([(-.413+.015*i,.057+i*.008,.276+.003*i,.004,.005),
                (-.39+.016*i,.063+.009*i,.274+.005*i,.008,.014),
                (-.286+.013*i,.11+.005*i,h+.038,.012,.022),
                (-.145+.011*i,.137,h,.029,.028),
                (-.061,.15,h,.009,.014)],
            lambda q,j:white if q==0 else (0x2c425b if q==1 else (0x526d8c if q==2 else 0x98aebb)),9,'z')
    for layer in range(2):
        for i in range(5):
            z=.076-.038*i-.062*layer
            a=.24+.01*i+.033*layer
            x=.16-.004*abs(i-2)-.01*layer
            m.loft([(z-.084,x-.005,a-.039,.004,.006),(z-.074,x+.001,a-.037,.012,.016),
                (z-.042,x+.008,a-.026,.014,.025),(z+.004,x-.006,a+.009,.013,.031),
                (z+.026,x-.022,a+.026,.009,.014)],
                lambda q,j: (0xf6f7ec if layer==0 else 0xdbe6e8) if q==0 else
                     ([0x96b2c9,0xaac4d4,0x90aec9][(i+layer)%3]),9,'z')
    m.finish('TernCoverts',O,1,S)
    m=Skin()

    m.loft([(-.117,0,.008,.073,.078),(-.071,0,.003,.107,.119),(-.014,0,.006,.13,.148),
            (.031,0,.004,.124,.146),(.081,0,-.011,.109,.117),(.118,0,-.018,.077,.081),
            (.134,0,-.024,.041,.044),(.136,0,-.028,.018,.022)],white,22)
    for i in range(3):
        x=.012+i*.013
        m.tube([(x,.098,-.043),(x,.131,-.063),(x-.02,.153-i*.007,-.124+i*.013)],[.024,.017,.001],white,7)
    for f in [-1,1]:
        for j in range(2):
            m.tube([(.096*f,-.04+.025*j,-.009),(.12*f,-.038+.021*j,-.044),
                    (.117*f,-.022+.026*j,-.096)],[.019,.015,.001],white,7)
    m.loft([(.093,0,.0,.049,.021),(.136,0,.002,.047,.024),(.186,0,.004,.034,.018),
            (.225,0,.003,.026,.017),(.254,0,-.001,.021,.016),(.263,0,-.009,.017,.015),(.269,0,-.022,.005,.004)],
           lambda i,j:0xffc736 if j<8 else 0xf39222,16,'z')
    for f in [-1,1]:
        m.orb((f*.031,.013,.195),(.005,.004,.012),0x9b4923,7)
    m.finish('TernHead',pos(0,.368,.154),2,S)
    m=Skin()
    m.loft([(-.024,0,0,.038,.016),(.002,0,-.008,.043,.015),(.065,0,-.009,.027,.013),
            (.103,0,-.008,.024,.016),(.123,0,-.004,.012,.006)],
           lambda i,j:0x763421 if j in (2,3,4) else (0xf06422 if i==2 else 0xffae23),12,'z')
    m.orb((0,.005,.054),(.022,.005,.042),0xea7962,9)
    m.finish('TernBill',pos(0,.356,.289),1,S)
    m=Skin()

    m.loft([(-.043,0,0,.047,.116),(.063,.015,-.024,.068,.178),(.196,.029,-.026,.049,.161),
           (.343,.068,.005,.037,.118),(.409,.071,.015,.019,.087)],0xb3d0de,12,'x')
    for i in range(7):
        x=.063+i*.047
        m.loft([(x-.015,.012,-.062,.032,.042),(x+.015,.014+i*.006,-.147,.021,.049),
                (x+.088,.033+i*.006,-.178+i*.006,.011,.032),(x+.108,.028+i*.006,-.181+i*.006,.005,.019)],
               0xe7efed if i%2 else 0xd6e2e4,8,'x')
    m.finish('TernArm',pos(.084,.245,.034),1,S)
    m=Skin()
    m.loft([(-.041,0,0,.032,.092),(.035,0,.0,.027,.127),(.193,-.01,-.081,.021,.098),
            (.27,-.037,-.151,.012,.057)],0x9fbac9,10,'x')
    for i in range(7):
        z=-.128+i*.031;L=.214+i*.056
        m.loft([(-.003,0,z,.02,.03),(.073,-.018,z-.018,.018,.043),(L*.65,-.046,z-.097,.014,.033),
                (L*.93,-.076,z-.234,.008,.027),(L,-.062,z-.244,.003,.006)],
               lambda k,j:white if k==3 else (0x2b3d55 if i>=3 and k>=1 else 0xa0bcce),9,'x')
    m.finish('TernPinions',pos(.458,.316,.043),1,S)
    m=Skin()
    m.tube([(0,0,0),(0,-.052,-.012),(0,-.086,-.037),(0,-.131,.015),(0,-.144,.03)],.012,0xe88d33)
    for f in [-1,0,1]:
        m.tube([(0,-.143,.03),(.029*f,-.146,.061),(.049*f,-.148,.106)],[.012,.015,.006],0xf5a934,6)
    for f in [1,-1]:
        m.loft([(.032,.003*f,-.148,.006,.003),(.064,.012*f,-.148,.022,.004),
          (.088,.022*f,-.149,.026,.005),(.099,.024*f,-.147,.022,.003)],0xffb638,8,'z')
    m.orb((0,-.086,-.034),(.014,.018,.014),0xf09928,8)
    m.finish('TernFoot',pos(.062,.155,.032),1,S)

def fish():
    collection('04  /  Horse mackerel')
    m=Skin()
    # Fusiform body with a narrow caudal peduncle and a small projecting lower jaw.
    sections=[(-.236,0,.006,.01,.013),(-.19,0,.005,.013,.016),(-.148,0,.002,.021,.029),
              (-.08,0,.0,.04,.054),(.018,0,0,.057,.076),(.083,0,.002,.055,.073),
              (.129,0,.003,.046,.06),(.171,0,.002,.036,.036),(.207,0,-.009,.019,.021),(.221,0,-.01,.009,.013)]
    def band(i,j):
        b=sin((j+.5)*tau/28)
        return 0x277790 if i==8 and j==0 else 0x195277 if b>.67 else 0x2695ac if b>.36 else 0x64bec3 if b>.12 else 0xffdc73 if b>0 else 0xd0ede0 if b>-.53 else 0xfff6e0
    m.loft(sections,band,28,'z')
    for f in [-1,1]:
        # Golden limbus, dark pupil, corneal highlight and gill arch.
        m.orb((f*.04,.011,.142),(.007,.0238,.024),0x1f5168,12)
        m.orb((f*.043,.011,.142),(.006,.0218,.022),0xffd45c,12)
        m.orb((f*.046,.012,.145),(.006,.017,.016),0x0a253b,12)
        m.orb((f*.051,.019,.151),(.0029,.0054,.005),white,8)
        m.orb((f*.051,.007,.137),(.002,.002,.002),0x81ebea,6)
        m.tube([(f*.031,.054,.104),(f*.052,.032,.084),(f*.057,.007,.078),
          (f*.056,-.026,.086),(f*.038,-.047,.112)],.002,0x2f647d,6)
        m.orb((f*.055,.023,.073),(.004,.008,.007),0x244865)
        m.tube([(f*.009,-.013,.221),(f*.02,-.015,.205),(f*.033,-.009,.174)],.0021,0x183045,6)
        # Fin fan, with thin gold-tipped rays.
        m.loft([(-.063,f*.079,-.032,.002,.004),(-.031,f*.077,-.027,.004,.01),
          (.03,f*.065,-.02,.007,.016),(.073,f*.056,-.007,.003,.011)],0x347f99,8,'z')
        m.tube([(f*.059,-.001,.062),(f*.071,-.013,.009),(f*.079,-.028,-.058)],[.0024,.0017,.0006],0xe7cd6b,6)
        m.loft([(-.334,0,f*.086,.0015,.003),(-.304,0,f*.058,.004,.017),
                (-.269,0,f*.026,.005,.028),(-.241,0,f*.011,.008,.021),
                (-.218,0,.005,.01,.01)],lambda i,j: 0xef9c37 if i==0 else 0xffdc62,9,'z')
        for v in range(3):
            m.tube([(0,.005,-.225),(f*.004,f*(.016+.008*v),-.259),(f*.002,f*(.031+.021*v),-.298-.01*v)],
                 [.002,.0014,.0006],0xedac39,5)
        m.loft([(-.038,f*.03,-.082,.002,.006),(.008,f*.027,-.069,.007,.014),(.027,f*.025,-.061,.006,.007)],0xedc154,7,'z')
    m.loft([(-.061,0,.065,.003,.025),(-.017,0,.077,.006,.031),(.017,0,.073,.008,.021),(.039,0,.064,.009,.007)],0x468da9,7,'z')
    for f in [1,-1]:
        m.loft([(-.174,0,.003+.026*f,.003,.009),(-.12,0,.003+.044*f,.004,.012),
            (-.078,0,.003+.057*f,.006,.016),(-.054,0,.003+.06*f,.007,.009)],
            0x45a0a5 if f==1 else 0xffda72,8,'z')
    m.finish('Aji',(1.92,.57,-1.72),1,3.8)


def equipment():
    collection('05  /  Dock equipment')
    m=Skin()
    # Tangential tread, swept casing and moulded sidewall lettering bands.
    profile=[(.64,.11),(.635,.219),(.724,.307),(.914,.341),(1.124,.311),(1.239,.257),
             (1.294,.184),(1.301,.073),(1.277,.054),(1.277,.04),(1.31,.028),(1.31,0)]
    angle=[(r,y) for r,y in profile]+[(r,-y) for r,y in reversed(profile[:-1])]
    m.shells([[(x,r*sin(tau*i/40),r*cos(tau*i/40)) for i in range(40)] for r,x in angle],
             lambda i,j:0x202d36 if i not in (3,4,17,18) else 0x33434b,True)
    for f in [-1,1]:
        for r in [.763,1.035]:
            m.tube([(.328*f,r*sin(tau*i/40),r*cos(tau*i/40)) for i in range(40)],.016,0x47515a,5,True)
        for j in range(28):
            a=tau*j/28
            m.tube([(.067*f,1.301*sin(a),1.301*cos(a)),(.146*f,1.313*sin(a+.041),1.313*cos(a+.041)),(.21*f,1.287*sin(a+.071),1.287*cos(a+.071))],.018,0x35444a,4)
    m.finish('Fender',(-2.16,.677,-1.524),0,.516)
    m=Skin()
    for j in range(3):
        m.tube([((1+.099*cos(tau*i*22/180+j*tau/3))*cos(tau*i/180),.102*sin(tau*i*22/180+j*tau/3),
                 (1+.099*cos(tau*i*22/180+j*tau/3))*sin(tau*i/180)) for i in range(180)],.105,
                 [0xcc6530,0xdb772e,0xe88940][j],6,True)
    m.finish('Hawser',(-2.01,.12,-.101),0,.534)

def interiors():
    collection('06  /  Cabin and ferry shelter')
    m=Skin()
    # Water-resistant fabric. Vary the amplitude and phase toward the hem.
    rows=[]
    amber=0xf7a315;lemon=0xffca2c
    for h,w,d,fold in [(-.319,.185,.089,.018),(-.31,.188,.09,.018),(-.278,.18,.088,.016),
                         (-.154,.16,.085,.014),(-.05,.146,.081,.011),(.08,.138,.078,.007),
                         (.146,.151,.081,.005),(.18,.093,.065,.002),(.211,.058,.051,0)]:
        row=[]
        for i in range(48):
            a=tau*i/48
            q=fold*(.72*cos(a*8+h*3.1)+.37*sin(a*11-h*4))
            row.append(((w+q)*cos(a),h+q*.49,(d+q)*sin(a)))
        rows.append(row)
    m.shells(rows,lambda i,j:amber if i<1 or j in (11,12) else lemon)
    for f in [-1,1]:
        m.loft([(-.174,.204*f,.047,.045,.038),(-.13,.204*f,.047,.054,.049),
                (-.12,.201*f,.039,.053,.05),(-.081,.188*f,.026,.061,.057),
                (-.04,.185*f,.015,.054,.06),(-.012,.183*f,.009,.065,.059),
                (.079,.152*f,0,.061,.065),(.134,.137*f,0,.056,.051),(.16,.104*f,.002,.041,.036)],
               lambda i,j:ink if i==0 else (milk if i in (1,4) else amber),14)
        m.tube([(.043*f,-.127,.088),(.082*f,-.115,.089),(.116*f,-.097,.065)],.013,0xdd8723)
        m.tube([(.047*f,.136,.089),(.052*f,.084,.087),(.06*f,.027,.089)],.004,white)
        m.orb((.06*f,.03,.089),(.011,.013,.012),ink)
    m.tube([(0,-.316,.106),(0,-.19,.102),(0,-.064,.096),(0,.089,.093),(0,.15,.08)],.006,milk)
    for i in range(6):m.orb((.015,-.267+.075*i,.096),(.009,.009,.009),0xc67e23)
    m.loft([(.121,0,-.009,.102,.078),(.169,0,.006,.118,.093),(.245,0,.007,.103,.079),
            (.298,0,0,.068,.059),(.318,0,-.008,.049,.042)],amber,16)
    m.orb((0,.215,.065),(.086,.068,.036),0x83532c,16)
    m.tube([(.087*cos(i*tau/28),.215+.071*sin(i*tau/28),.085) for i in range(28)],.012,lemon,7,True)
    m.finish('Oilskin',(3.91,.79,-.748),1,2.2)
    # Porcelain enamel kettle with a rolled lip, wood knob and swivel bail.
    m=Skin()
    mint=0x3fc4bd;dark=0x246674
    m.loft([(.01,0,0,.114,.114),(.021,0,0,.157,.157),(.037,0,0,.169,.169),
            (.086,0,0,.173,.173),(.183,0,0,.153,.153),(.236,0,0,.114,.114),
            (.249,0,0,.107,.107)],lambda i,j:dark if i<=1 else (milk if i==4 else mint),24)
    m.loft([(.246,0,0,.116,.116),(.256,0,0,.126,.126),(.277,0,0,.104,.104),
            (.284,0,0,.032,.032)],dark,20)
    m.orb((0,.298,0),(.043,.033,.043),0xbb632c)
    m.tube([(-.114,.109,0),(-.181,.132,0),(-.218,.171,0),(-.234,.229,0),(-.264,.267,0),
            (-.278,.274,0)],[.073,.062,.048,.035,.037,.046],mint,12)
    m.tube([(-.267,.266,0),(-.283,.279,0)],.044,ink,14)
    for f in [-1,1]:m.orb((f*.145,.17,0),(.026,.028,.039),dark)
    m.tube([(.156*cos(i*pi/18),.181+.258*sin(i*pi/18),0) for i in range(19)],
           [.026 if 5<=i<=13 else .013 for i in range(19)],lambda i,j:0x995233 if 5<=i<13 else ink,10)
    m.finish('Kettle',(3.21,.0,-2.41),1,2.97)

def studio_details():
    # Viewport-only accessories. The browser articulates its own blinking eyes and collar.
    global col
    col=bpy.data.collections['02  /  Mugi']
    m=Skin()
    for f in [-1,1]:
        m.orb((.09*f,.008,.166),(.041,.038,.023),ink)
        m.orb((.09*f,.005,.173),(.036,.033,.022),0x7baf58)
        m.orb((.09*f,.009,.183),(.022,.029,.017),ink)
        m.orb((.091*f-.01,.029,.202),(.012,.012,.007),white)
        m.orb((.036*f,-.063,.193),(.058,.042,.025),milk)
        m.tube([(0,-.055,.231),(.014*f,-.083,.225),(.04*f,-.073,.222)],.004,ink)
        for i in range(3):
            m.tube([(.069*f,-.061-i*.009,.185),(.16*f,-.042-i*.022,.204),(.266*f,-.029-i*.039,.18)],.0026,milk)
        for k in range(2):
            x=(.045+.04*k)*f
            m.tube([(x,.081+.022*k,.153-.018*k),(x,.124,.119-k*.026),(x,.151,.05-k*.018)],
                   [.003,.015,.019],0xad592e)
    m.orb((0,-.043,.228),(.02,.014,.012),0x592933)
    m.finish('Mugi expressions',(-2.23,1.269,1.877),1,3*.748)['instance_only']=True
    m=Skin()
    m.tube([(.109*cos(i*tau/32),-.086*sin(i*tau/32),.086*sin(i*tau/32)) for i in range(32)],.012,0xd63539,8,True)
    m.finish('Mugi collar',(-2.23,1.045,1.73),1,3)['instance_only']=True


launch();tabby();gull();fish();equipment();interiors();studio_details()
def instance(name,x,y,z,S,flip=1):
    o=bpy.data.objects[name]
    link=o.copy();o.users_collection[0].objects.link(link)
    link.location=xyz((x,y,z));link.scale=(flip*S,S,S);link['instance_only']=True
instance('MugiPaw',-2.47,.642,1.4,3)
instance('MugiHaunch',-2.47,.642,.269,3)
instance('MugiEar',-2.23-3*.116*.748,3*(.423+.096*.748),.89+3*(.329-.025*.748),3*.748,-1)
m=Skin()
col=bpy.data.collections['03  /  White gull']
for f in [-1,1]:
    m.orb((f*.092,.026,.103),(.019,.021,.022),ink,12)
    m.orb((f*.101,.035,.116),(.006,.006,.006),white)
m.finish('Tern expression',(2.45,.762,1.631),1,2.07)['instance_only']=True
for name,x,y,z in [('TernCoverts',0,0,0),('TernArm',.084,.245,.034),('TernPinions',.458,.316,.043),('TernFoot',.062,.155,.032)]:
    instance(name,2.45-2.07*x,2.07*y,1.312+2.07*z,2.07,-1)
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        s=area.spaces.active
        s.shading.color_type='MATERIAL'
        s.shading.light='STUDIO'
        s.shading.show_cavity=True
        s.overlay.show_overlays=False
        s.region_3d.view_distance=9.7
        s.region_3d.view_location=(.33,0,.45)
        s.region_3d.view_rotation=(.8365,.4830,.1294,.2241)
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'source'/'Shione.blend'),compress=True)
import runpy
runpy.run_path(str(ROOT/'source'/'export_library.py'),run_name='__main__')

