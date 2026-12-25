"""
Three Zebraish products for the 3D page: a watch, a drink can and a sneaker. Front faces -Y, up is +Z.
Moving parts are their own objects (hour, minute, second, tab, mouth, and the sneaker's sole, insole, tongue, laces, toe, heel, upper) so the page can play with them.

  python products.py OUT [watch|can|sneaker ...]     writes OUT/<name>.glb, shading baked into the vertex colours
"""
import math, os, sys
import numpy as np
import bpy, bmesh
from mathutils import Matrix, Vector

RAD = math.radians


def path(pts, n=6):
    """outline in (r, z); a third number rounds that corner to that radius"""
    out = []
    for i, p in enumerate(pts):
        q = np.array(p[:2], float)
        if len(p) < 3 or i in (0, len(pts) - 1): out.append(q); continue
        a, b = (np.array(pts[j][:2], float) - q for j in (i - 1, i + 1)); la, lb = np.linalg.norm(a), np.linalg.norm(b); a /= la; b /= lb
        th = math.acos(np.clip(a @ b, -1, 1))
        if th > 3.1: out.append(q); continue
        d = min(p[2] / math.tan(th / 2), la * .49, lb * .49); r = d * math.tan(th / 2); m = (a + b) / np.linalg.norm(a + b); c = q + m * r / math.sin(th / 2)
        s, e = q + a * d - c, q + b * d - c; w = math.acos(np.clip(s @ e / (np.linalg.norm(s) * np.linalg.norm(e)), -1, 1))
        for k in range(n + 1): t = k / n; out.append(c + (s * math.sin((1 - t) * w) + e * math.sin(t * w)) / math.sin(w) if w > 1e-6 else q)
    return out


def curve(P, n=60):
    """an even, smooth line through points"""
    P = np.array(P, float); t = np.linspace(0, len(P) - 1, 600); i = np.clip(t.astype(int), 0, len(P) - 2); f = (t - i)[:, None]; g = lambda k: P[np.clip(k, 0, len(P) - 1)]
    Q = .5 * (2 * g(i) + (g(i + 1) - g(i - 1)) * f + (2 * g(i - 1) - 5 * g(i) + 4 * g(i + 1) - g(i + 2)) * f**2 + (3 * g(i) - g(i - 1) - 3 * g(i + 1) + g(i + 2)) * f**3)
    d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(Q, axis=0), axis=1))]; s = np.linspace(0, d[-1], n); return np.c_[[np.interp(s, d, Q[:, k]) for k in range(Q.shape[1])]].T


MATS = {}
def mat(name):
    if name not in MATS: MATS[name] = bpy.data.materials.new(name)
    return MATS[name]


def obj(name, make, material, bevel=0, seg=3, sharp=35, parent=None):
    bm = bmesh.new(); make(bm); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); me.materials.append(mat(material)); o.parent = parent
    if bevel:
        m = o.modifiers.new("b", "BEVEL"); m.width = bevel; m.segments = seg; m.limit_method = "ANGLE"; m.angle_limit = RAD(30); m.harden_normals = False; bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.modifier_apply(modifier="b"); o.select_set(False)
    for f in o.data.polygons: f.use_smooth = True
    o.data.set_sharp_from_angle(angle=RAD(sharp)); return o


def lathe(prof, seg=96, oval=(1, 1), ridge=0, uv=None):
    """spins an outline about Z. ridge: how deep a grip is cut round it. uv: 'wrap' or 'flat'"""
    P = [(max(r, 0), z) for r, z in prof]
    def make(bm):
        rings = []
        for r, z in P:
            if r < 1e-6: rings.append([bm.verts.new((0, 0, z))]); continue
            rings.append([bm.verts.new((oval[0] * (r - ridge * (k % 2) * (r > .5 * max(p[0] for p in P))) * math.cos(2 * math.pi * k / seg), oval[1] * (r - ridge * (k % 2) * (r > .5 * max(p[0] for p in P))) * math.sin(2 * math.pi * k / seg), z)) for k in range(seg)])
        layer = bm.loops.layers.uv.new("UVMap") if uv else None; R = max(p[0] for p in P); zs = [p[1] for p in P]; z0, z1 = min(zs), max(zs)
        for a, b in zip(rings, rings[1:]):
            if len(a) == 1 and len(b) == 1: continue
            for k in range(seg):
                j = (k + 1) % seg; v = [a[0], b[j], b[k]] if len(a) == 1 else [a[k], a[j], b[0]] if len(b) == 1 else [a[k], a[j], b[j], b[k]]; f = bm.faces.new(v)
                if uv == "wrap":
                    for l in f.loops: u = (k + (1 if (l.vert in (a[j] if len(a) > 1 else None, b[j] if len(b) > 1 else None)) else 0)) / seg; l[layer].uv = (u, (l.vert.co.z - z0) / (z1 - z0))
                if uv == "flat":
                    for l in f.loops: l[layer].uv = (.5 + l.vert.co.x / (2 * R * oval[0]), .5 + l.vert.co.y / (2 * R * oval[1]))
    return make


def slab(poly, x0, x1):
    """a flat outline in (y, z) pushed along x"""
    def make(bm):
        A, C = ([bm.verts.new((x, *p)) for p in poly] for x in (x0, x1)); bm.faces.new(A); bm.faces.new(C[::-1]); n = len(poly)
        for i in range(n): bm.faces.new((A[i], C[i], C[(i + 1) % n], A[(i + 1) % n]))
    return make


def box(x, y, z, at=(0, 0, 0)):
    def make(bm):
        bmesh.ops.create_cube(bm, size=1)
        for v in bm.verts: v.co = Vector((v.co.x * x + at[0], v.co.y * y + at[1], v.co.z * z + at[2]))
    return make


def ribbon(line, across, section, width, thick, caps=True, uvs=False):
    """sweeps a section along a line lying in one plane. across: the direction the width runs. width, thick: along the line, 0 to 1"""
    L = np.array(line, float); T = np.gradient(L, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; X = np.array(across, float)
    def make(bm):
        layer = bm.loops.layers.uv.new("UVMap") if uvs else None; rings = []; n = len(section); m = len(L)
        for i, (p, t) in enumerate(zip(L, T)):
            nn = np.cross(t, X); f = i / (m - 1); rings.append([bm.verts.new(p + X * a * width(f) + nn * b * thick(f)) for a, b in section])
        for i, (a, b) in enumerate(zip(rings, rings[1:])):
            for k in range(n):
                f = bm.faces.new((a[k], a[(k + 1) % n], b[(k + 1) % n], b[k]))
                if uvs:
                    for l, (u, v) in zip(f.loops, ((k, i), (k + 1, i), (k + 1, i + 1), (k, i + 1))): l[layer].uv = (u / n * 3, v / m * 10)
        if caps: bm.faces.new(rings[0]); bm.faces.new(rings[-1][::-1])
    return make


def pill(a, b, n=28, p=4.0):
    """a soft rectangle, half sizes a and b"""
    return [(a * abs(math.cos(t)) ** (2 / p) * math.copysign(1, math.cos(t)), b * abs(math.sin(t)) ** (2 / p) * math.copysign(1, math.sin(t))) for t in np.linspace(0, 2 * math.pi, n, endpoint=False)]


def turn(o, m):
    o.data.transform(m); o.data.update(); return o


FACE = Matrix.Rotation(RAD(90), 4, "X")  # what was built upright now faces the front


def watch():
    root = bpy.data.objects.new("watch", None); bpy.context.scene.collection.objects.link(root); add = lambda n, mk, m, **k: obj(n, mk, m, parent=root, **k)
    turn(add("case", lathe(path([(0, -.24), (.80, -.24, .02), (.86, -.20, .02), (.985, -.11, .05), (1.0, .11, .03), (.965, .14, .008), (.965, .165, .008), (.93, .165)], 5), 128), "brushed"), FACE)
    turn(add("bezel", lathe(path([(.93, .10), (.985, .15, .012), (.985, .215, .02), (.90, .315, .03), (.845, .325, .012), (.825, .30, .01), (.815, .19)], 5), 160), "steel"), FACE)
    turn(add("dial", lathe([(.82, .192), (.6, .192), (.3, .192), (0, .192)], 96, uv="flat"), "dial"), FACE)
    turn(add("crystal", lathe(path([(.828, .30), (.828, .335, .02), (.70, .355), (.4, .372), (0, .378)], 5), 96), "crystal"), FACE)
    for i in range(12):
        a = -i * math.pi / 6; big = i % 3 == 0; w, l = (.062, .20) if big else (.036, .15); o = add(f"mark{i}", box(w, l, .035, (0, .70 - l / 2, .21)), "steel", bevel=.009, seg=2); turn(o, FACE @ Matrix.Rotation(a, 4, "Z"))
    for n, w, l, back, z, m, bv in (("hour", .072, .44, .10, .238, "steel", .012), ("minute", .052, .66, .12, .262, "steel", .010), ("second", .014, .70, .20, .284, "accent", .003)):
        def hand(bm, w=w, l=l, back=back, z=z):
            P = [(-w * .5, -back), (w * .5, -back), (w * .5, l * .82), (w * .12, l), (-w * .12, l), (-w * .5, l * .82)]; A, C = ([bm.verts.new((x, y, zz)) for x, y in P] for zz in (z - .007, z + .007)); bm.faces.new(A); bm.faces.new(C[::-1])
            for i in range(6): bm.faces.new((A[i], C[i], C[(i + 1) % 6], A[(i + 1) % 6]))
        turn(add(n, hand, m, bevel=bv * .45, seg=2), FACE)
    turn(add("hub", lathe(path([(0, .22), (.045, .22), (.045, .305, .012), (0, .308)], 4), 40), "accent"), FACE)
    for sx in (-1, 1):
        for sy in (-1, 1):
            P = [(.62, .12), (.86, .13), (1.05, .075), (1.21, -.045), (1.30, -.20), (1.285, -.27), (1.20, -.285), (1.05, -.235), (.62, -.21)]; o = add(f"lug{sx}{sy}", slab(P, .395, .565), "brushed", bevel=.022, seg=3); turn(o, FACE @ Matrix.Diagonal((sx, sy, 1, 1)))
    turn(add("stem", lathe([(0, 0), (.07, 0), (.07, .10), (0, .10)], 32), "steel"), Matrix.Translation((.97, 0, 0)) @ Matrix.Rotation(RAD(90), 4, "Y"))
    turn(add("crown", lathe(path([(0, 0), (.125, 0, .02), (.135, .03), (.135, .14), (.118, .165, .02), (.07, .172), (0, .172)], 3), 56, ridge=.012), "steel", sharp=20), Matrix.Translation((1.03, 0, 0)) @ Matrix.Rotation(RAD(90), 4, "Y"))
    half = [(1.13, -.13), (1.30, -.40), (1.40, -.85), (1.30, -1.38), (.95, -1.84), (.45, -2.05)]; loop = half + [(0, -2.10)] + [(-u, d) for u, d in half[::-1]]; L = curve([(0, -d, u) for u, d in loop], 150)
    w = lambda f: 1 - .20 * math.sin(math.pi * f) ** 2; th = lambda f: 1 - .30 * math.sin(math.pi * f) ** 2 + .35 * math.exp(-(min(f, 1 - f) / .05) ** 2)
    add("strap", ribbon(L, (1, 0, 0), pill(.388, .066, 32, 4.5), w, th, uvs=True), "leather")
    T = np.gradient(L, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]
    def thread(bm):
        for f in np.linspace(.035, .465, 26).tolist() + np.linspace(.535, .965, 26).tolist():
            i = int(f * 149); p, t = L[i], T[i]; nn = np.cross(t, (1, 0, 0))
            for s in (-1, 1):
                for side in (-1,):
                    c = p + np.array((1, 0, 0)) * s * .315 * w(f) + nn * side * .0585 * th(f); g = bmesh.ops.create_uvsphere(bm, u_segments=6, v_segments=4, radius=1); M = Matrix((( 1, 0, 0), tuple(t), tuple(nn))).transposed().to_4x4()
                    for v in g["verts"]: v.co = Vector(c) + (M @ Vector((v.co.x * .011, v.co.y * .030, v.co.z * .013)))
    add("thread", thread, "thread")
    o = add("buckle", lambda bm: frame(bm, .40, .20, .035), "steel", bevel=.014, seg=3); turn(o, Matrix.Translation((0, 2.115, .02)) @ Matrix.Rotation(RAD(90), 4, "X")); add("pin", box(.05, .035, .36, (0, 2.185, .02)), "steel", bevel=.014, seg=3)
    return root


def frame(bm, a, b, t):
    """a rectangular ring"""
    o = [(-a, -b), (a, -b), (a, b), (-a, b)]; i = [(x - math.copysign(t * 1.6, x), y - math.copysign(t * 1.6, y)) for x, y in o]; V = {(k, z): [bm.verts.new((x, y, z)) for x, y in P] for k, P in (("o", o), ("i", i)) for z in (-t, t)}
    for k in range(4):
        j = (k + 1) % 4; bm.faces.new((V["o", -t][k], V["o", -t][j], V["o", t][j], V["o", t][k])); bm.faces.new((V["i", -t][k], V["i", t][k], V["i", t][j], V["i", -t][j]))
        for z in (-t, t): bm.faces.new((V["o", z][k], V["i", z][k], V["i", z][j], V["o", z][j]))


def can():
    root = bpy.data.objects.new("can", None); bpy.context.scene.collection.objects.link(root); add = lambda n, mk, m, **k: obj(n, mk, m, parent=root, **k); z = 1.25
    add("label", lathe(path([(.43, -1.17), (.5, -1.05, .10), (.5, 1.0, .12), (.435, 1.14)], 10), 160, uv="wrap"), "label", sharp=80)
    add("foot", lathe(path([(.0, -1.10), (.22, -1.13), (.33, -1.23, .04), (.36, -1.25, .012), (.385, -1.245, .02), (.40, -1.205, .03), (.43, -1.17)], 5), 128), "alu", sharp=80)
    add("top", lathe(path([(.435, 1.14), (.43, 1.165, .012), (.447, 1.18, .01), (.455, 1.20), (.455, 1.235, .012), (.44, 1.25, .010), (.425, 1.245, .010), (.412, 1.16, .012), (.395, 1.145, .012), (.38, 1.16, .012), (.365, 1.185, .015), (.33, 1.185, .01), (.325, 1.178, .008), (.2, 1.178), (0, 1.178)], 4), 160), "alu", sharp=80)
    S = Matrix.Translation((0, 0, 0))
    oval = [(.125 * math.cos(t), -.165 + .115 * math.sin(t)) for t in np.linspace(0, 2 * math.pi, 48, endpoint=False)]
    line = np.array([(x, y, 1.181) for x, y in oval + oval[:1]]); add("score", ribbon(line, (0, 0, 1), pill(.006, .005, 10, 2), lambda f: 1, lambda f: 1, caps=False), "alu")
    def disc(bm): bm.faces.new([bm.verts.new((x * .97, y * .97 - .005, 1.1805)) for x, y in oval])
    add("mouth", disc, "hole")
    def tab(bm):
        n = 56; o = [(.105 * math.copysign(abs(math.cos(t)) ** .72, math.cos(t)), .055 + .175 * math.copysign(abs(math.sin(t)) ** .72, math.sin(t))) for t in np.linspace(0, 2 * math.pi, n, endpoint=False)]; i = [(.066 * math.copysign(abs(math.cos(t)) ** .8, math.cos(t)), .125 + .068 * math.copysign(abs(math.sin(t)) ** .8, math.sin(t))) for t in np.linspace(0, 2 * math.pi, n, endpoint=False)]
        V = [[bm.verts.new((x, y, h)) for x, y in P] for P, h in ((o, 1.20), (o, 1.222), (i, 1.222), (i, 1.20))]
        for a, b in zip(V, V[1:] + V[:1]):
            for k in range(n): bm.faces.new((a[k], a[(k + 1) % n], b[(k + 1) % n], b[k]))
    t = add("tab", tab, "tab", bevel=.008, seg=3); add("rivet", lathe(path([(.045, 1.175), (.045, 1.20, .006), (.034, 1.232, .008), (0, 1.234)], 4), 40), "alu")
    t.data.transform(Matrix.Translation((0, 0, -1.205))); t.location = (0, 0, 1.205); return root


def closed(P, n):
    """a smooth ring through points, n steps round, passing through point i at i / len(P)"""
    P = np.array(P, float); m = len(P); t = np.linspace(0, m, n, endpoint=False); i = t.astype(int); f = (t - i)[:, None]; g = lambda k: P[k % m]
    return .5 * (2 * g(i) + (g(i + 1) - g(i - 1)) * f + (2 * g(i - 1) - 5 * g(i) + 4 * g(i + 1) - g(i + 2)) * f**2 + (3 * g(i) - g(i - 1) - 3 * g(i + 1) + g(i + 2)) * f**3)


# The shoe lies along X, toe at +X. Each row: where the upper meets the sole (x, y), and where it ends above, at the collar or beside the laces (x, y, z)
LAST = [((-1.43, .00), (-1.33, .00, 1.33)), ((-1.31, .28), (-1.22, .20, 1.27)), ((-.92, .385), (-.88, .275, 1.10)), ((-.45, .37), (-.52, .285, 1.07)), ((-.05, .385), (-.24, .215, 1.16)), ((.38, .455), (.06, .165, 1.02)), ((.78, .495), (.38, .145, .86)), ((1.14, .42), (.62, .10, .755)), ((1.40, .20), (.70, .045, .725)),
        ((1.47, -.03), (.71, -.01, .72)), ((1.38, -.24), (.69, -.06, .727)), ((1.08, -.42), (.60, -.11, .76)), ((.70, -.455), (.36, -.145, .865)), ((.30, -.405), (.05, -.165, 1.02)), ((-.10, -.345), (-.24, -.215, 1.16)), ((-.48, -.34), (-.52, -.28, 1.07)), ((-.92, -.365), (-.88, -.27, 1.10)), ((-1.31, -.27), (-1.22, -.195, 1.27))]
NU = 288
ease = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
spring = lambda x: .13 * ease(x, .75, 1.6) + .03 * ease(-x, 1.05, 1.5)  # how far the sole lifts off the floor at each end
solid = lambda x: .300 - .045 * ease(x, -.6, .5) + .03 * ease(x, .9, 1.5)  # how thick the sole is


def upper_at(U, t):
    """the upper's surface: U steps round from the heel, t from the sole (0) to the opening (1)"""
    foot = closed([a for a, _ in LAST], NU); top = closed([b for _, b in LAST], NU); U = np.asarray(U, float); i = np.floor(U).astype(int) % NU; j = (i + 1) % NU; f = (U - np.floor(U))[..., None]; B2 = foot[i] * (1 - f) + foot[j] * f; T = top[i] * (1 - f) + top[j] * f
    B = np.concatenate([B2, (spring(B2[..., :1]) + solid(B2[..., :1]) - .05)], -1); toe = ease(B2[..., :1], .35, 1.25); rise = T[..., 2:] - B[..., 2:]; out = B[..., :2] - T[..., :2]; up = np.zeros_like(B); up[..., 2:] = 1
    a = B + up * rise * (.40 + .38 * toe); a[..., :2] += out * (.16 - .10 * toe); b = T.copy(); b[..., :2] += out * (.42 + .22 * toe); b[..., 2:] -= rise * (.42 - .40 * toe); t = np.asarray(t, float)[..., None]
    p = B * (1 - t)**3 + 3 * a * t * (1 - t)**2 + 3 * b * t * t * (1 - t) + T * t**3
    p[..., 2:] -= .030 * np.exp(-((p[..., :1] - .72) / .10)**2) * np.sin(np.pi * np.clip(t, 0, 1)) * (t > .3); return p


def skin(U, t, off):
    e = .02; p = upper_at(U, t); du = upper_at(np.asarray(U) + .5, t) - upper_at(np.asarray(U) - .5, t); dv = upper_at(U, np.asarray(t) + e) - upper_at(U, np.asarray(t) - e); n = np.cross(dv, du); n /= np.linalg.norm(n, axis=-1)[..., None] + 1e-9; return p + n * np.asarray(off)[..., None]


def grid(P, uv=None, wrap=False):
    def make(bm):
        V = [[bm.verts.new(q) for q in row] for row in P]; layer = bm.loops.layers.uv.new("UVMap"); m, n = len(V), len(V[0])
        for i in range(m - 1):
            for k in range(n if wrap else n - 1):
                q = [(i, k), (i, k + 1), (i + 1, k + 1), (i + 1, k)]; f = bm.faces.new([V[a][b % n] for a, b in q])
                for l, (a, b) in zip(f.loops, q): l[layer].uv = uv(a / (m - 1), b / (n if wrap else n - 1)) if uv else (b / 12, a / 12)
    return make


def panel(u0, u1, lo, hi, lift=.022, nu=72, nt=14):
    """a second piece of leather laid on the upper, its edge turned down. lo and hi: its lower and upper edge along the way"""
    a = np.r_[0, 0, np.linspace(0, 1, nu)[1:-1], 1, 1]; b = np.r_[0, 0, .03, np.linspace(0, 1, nt)[1:-1], .97, 1, 1]; A, Bt = np.meshgrid(a, b); ia, ib = np.meshgrid(np.arange(len(a)), np.arange(len(b))); edge = (ia == 0) | (ia == len(a) - 1) | (ib == 0) | (ib == len(b) - 1)
    soft = np.minimum(np.minimum(A, 1 - A) * 26, np.minimum(Bt, 1 - Bt) * 9); L = lo(A); H = hi(A); return skin(u0 + (u1 - u0) * A, L + (H - L) * Bt, np.where(edge, -.012, lift * (.62 + .38 * np.sqrt(np.clip(soft, 0, 1)))))


def seam(P, normal, gap=.052, size=(.0165, .0062, .0070)):
    """stitches along a line, normal: which way is up at each point"""
    P = np.array(P, float); N = np.array(normal, float); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; at = np.arange(gap / 2, d[-1], gap)
    def make(bm):
        for s in at:
            k = min(np.searchsorted(d, s), len(P) - 1); f = (s - d[k - 1]) / (d[k] - d[k - 1] + 1e-9); c = P[k - 1] * (1 - f) + P[k] * f; t = P[k] - P[k - 1]; t /= np.linalg.norm(t); n = N[k] / np.linalg.norm(N[k]); x = np.cross(n, t); g = bmesh.ops.create_uvsphere(bm, u_segments=6, v_segments=4, radius=1)
            for v in g["verts"]: q = v.co; v.co = Vector(c + t * q.x * size[0] + x * q.y * size[1] + n * q.z * size[2])
    return make


def edge_seam(u0, u1, t, lift=.0225, n=120):
    a = np.linspace(0, 1, n); U = u0 + (u1 - u0) * a; T = t(a); P = skin(U, T, np.full(n, lift)); return seam(P, skin(U, T, np.full(n, lift + .05)) - P)


def sneaker():
    root = bpy.data.objects.new("sneaker", None); bpy.context.scene.collection.objects.link(root); G = {}
    for n in ("sole", "insole", "tongue", "laces", "toe", "heel", "upper"): G[n] = bpy.data.objects.new(n, None); bpy.context.scene.collection.objects.link(G[n]); G[n].parent = root
    add = lambda g, n, mk, m, **k: obj(n, mk, m, parent=G[g], **k); step = NU / len(LAST)
    foot = closed([a for a, _ in LAST], NU); d = np.roll(foot, -1, 0) - np.roll(foot, 1, 0); nrm = np.c_[-d[:, 1], d[:, 0]]; nrm /= np.linalg.norm(nrm, axis=1)[:, None]; nrm *= np.sign((nrm * (foot - foot.mean(0))).sum(1))[:, None]
    def ring(out, h):  # h: 0 at the floor, 1 at the top of the sole
        p = foot + nrm * out; return np.c_[p, spring(foot[:, 0]) + solid(foot[:, 0]) * h]
    wall = [(.035, .13), (.055, .16), (.064, .22), (.066, .40), (.064, .58), (.058, .615), (.046, .625), (.046, .665), (.058, .675), (.060, .74), (.056, .93), (.046, .985), (.030, 1.0), (.012, .985), (.004, .90), (-.03, .80)]
    P = [ring(o, h) for o, h in wall]; P.append(np.c_[foot * [.82, 0], P[-1][:, 2]]); add("sole", "wall", grid(P, wrap=True), "rubber", sharp=60)
    add("sole", "line", grid([ring(.047, .620), ring(.0535, .628), ring(.0555, .645), ring(.0535, .662), ring(.047, .670)], wrap=True), "accent", sharp=80)
    base = [ring(o, h) for o, h in ((.037, .14), (.048, .12), (.046, .03), (.030, .0), (-.06, .0), (-.16, .0))]; c = np.c_[foot * [.55, .0] + [0, 0], spring(foot[:, 0] * .55) * 0 + .004]; add("sole", "tread", grid(base + [c], wrap=True), "gum", sharp=50)
    def bars(bm):
        for x in np.arange(-1.28, 1.36, .115):
            w = np.interp(x, [-1.4, -1.2, -.8, -.2, .5, .9, 1.2, 1.4], [.05, .22, .30, .27, .37, .39, .29, .08]); z = float(spring(np.array(x)))
            for s in (-1, 1): g = bmesh.ops.create_cube(bm, size=1); [setattr(v, "co", Vector((x + v.co.x * .055 + abs(v.co.y + .5) * .10, s * (w * .52 + v.co.y * w * .86 * s), z + v.co.z * .035 - .004))) for v in g["verts"]]
    add("sole", "bars", bars, "gum", bevel=.007, seg=2)
    add("insole", "bed", grid([ring(-.055, .93), ring(-.065, .97), ring(-.10, .985), ring(-.2, .975), np.c_[foot * [.8, 0], spring(foot[:, 0] * .8) + solid(foot[:, 0]) * .97]], wrap=True), "accent", sharp=80)

    U = np.arange(NU); T = np.linspace(0, 1, 32); O = [skin(U, np.full(NU, t), np.zeros(NU)) for t in T]; I = [skin(U, np.full(NU, t), np.full(NU, -.034)) for t in T[::-3]]
    add("upper", "body", grid(O, uv=lambda a, b: (a * .5, b), wrap=True), "zebra", sharp=70); add("upper", "lining", grid([O[-1]] + I, wrap=True), "lining", sharp=70)
    # the padded collar
    ks = np.arange(-4.05 * step, 4.06 * step, 2); C = skin(ks, np.full(len(ks), .985), np.full(len(ks), -.018)); Tn = np.gradient(C, axis=0); Tn /= np.linalg.norm(Tn, axis=1)[:, None]; sidev = skin(ks, np.full(len(ks), .985), np.full(len(ks), .1)) - C; sidev -= (sidev * Tn).sum(1)[:, None] * Tn; sidev /= np.linalg.norm(sidev, axis=1)[:, None]; upv = np.cross(sidev, Tn); upv *= np.sign(upv[:, 2:]); R = []
    for i, c in enumerate(C): f = i / (len(C) - 1); w = min(1, .12 + 7 * min(f, 1 - f)) ** .5; R.append([c + sidev[i] * math.cos(a) * .052 * w + upv[i] * (math.sin(a) * .062 * w) for a in np.linspace(0, 2 * math.pi, 18, endpoint=False)])
    def tube(bm):
        V = [[bm.verts.new(q) for q in r] for r in R]
        for a, b in zip(V, V[1:]):
            for k in range(18): bm.faces.new((a[k], a[(k + 1) % 18], b[(k + 1) % 18], b[k]))
        bm.faces.new(V[0]); bm.faces.new(V[-1][::-1])
    add("upper", "collar", tube, "black", sharp=180)
    # leather over the toe, the heel and the lace holes
    c0 = 9 * step; w = 2.75 * step; arch = lambda a: .16 + .40 * np.sin(np.pi * a) ** .55; add("toe", "cap", grid(panel(c0 - w, c0 + w, lambda a: a * 0 + .0, arch, .024)), "black", sharp=60); add("toe", "capseam", edge_seam(c0 - w * .965, c0 + w * .965, lambda a: arch(.0175 + a * .965) - .045, .026), "thread")
    def holes(bm):
        for i, (tt, n) in enumerate(((.20, 13), (.265, 12), (.33, 11), (.395, 10))):
            for a in np.linspace(-.42, .42, n): q = c0 + a * w * (1 - .12 * i); p = skin(np.array([q]), np.array([tt]), np.array([.0245]))[0]; o = skin(np.array([q]), np.array([tt]), np.array([.06]))[0] - p; o /= np.linalg.norm(o); x = np.cross(o, (0, 0, 1)); x /= np.linalg.norm(x); y = np.cross(o, x); f = bm.faces.new([bm.verts.new(p + (x * math.cos(k) + y * math.sin(k)) * .0125) for k in np.linspace(0, 2 * math.pi, 14, endpoint=False)])
    add("toe", "airholes", holes, "hole")
    hw = 2.7 * step; back = lambda a: .30 + .62 * np.sin(np.pi * a) ** 1.5; add("heel", "counter", grid(panel(-hw, hw, lambda a: a * 0, back, .024)), "black", sharp=60); add("heel", "counterseam", edge_seam(-hw * .965, hw * .965, lambda a: back(.0175 + a * .965) - .045, .026), "thread")
    tw = .62 * step; add("heel", "tab", grid(panel(-tw, tw, lambda a: a * 0 + .42, lambda a: a * 0 + .97, .046, 24)), "accent", sharp=60)
    for s, n in ((1, "L"), (-1, "R")):
        u = lambda k: (k * step) if s > 0 else (NU - k * step); a0, a1 = u(4.15), u(8.15); low = lambda a: .70 - .02 * a + .10 * a ** 3; add("upper", f"stay{n}", grid(panel(a0, a1, low, lambda a: a * 0 + .985, .022)), "black", sharp=60); add("upper", f"stayseam{n}", edge_seam(a0 + (a1 - a0) * .02, a0 + (a1 - a0) * .98, lambda a: low(a) + .035, .024), "thread")
    # tongue
    L = curve([(.70, 0, .665), (.45, 0, .775), (.15, 0, .915), (-.10, 0, 1.055), (-.31, 0, 1.19), (-.47, 0, 1.33), (-.58, 0, 1.45)], 60); sec = [(a, b - .9 * a * a) for a, b in pill(.27, .036, 40, 3.2)]
    def tongue(bm):
        Tg = np.gradient(L, axis=0); Tg /= np.linalg.norm(Tg, axis=1)[:, None]; V = []
        for i, (p, t) in enumerate(zip(L, Tg)):
            f = i / 59; n = np.array((t[2], 0, -t[0])); end = min(1, (1 - f) * 14 + .25) ** .5; w = (.42 + .60 * f ** .8) * end; th = (.7 + .7 * ease(f, .55, .8)) * end; V.append([bm.verts.new(p + np.array((0, 1, 0)) * a * w + n * ((b + .9 * a * a) * th - .9 * a * a)) for a, b in sec])
        for a, b in zip(V, V[1:]):
            for k in range(40): bm.faces.new((a[k], a[(k + 1) % 40], b[(k + 1) % 40], b[k]))
        bm.faces.new(V[0]); bm.faces.new(V[-1][::-1])
    add("tongue", "flap", tongue, "black", sharp=180); add("tongue", "badge", box(.15, .22, .022, (0, 0, 0)), "accent", bevel=.010); t = L[50] - L[48]; t /= np.linalg.norm(t); n = np.array((t[2], 0, -t[0])); turn(bpy.data.objects["badge"], Matrix.Translation(L[49] + n * .042) @ Matrix((tuple(np.cross(n, (0, 1, 0)) * -1), (0, 1, 0), tuple(n))).transposed().to_4x4())
    # laces, straight across, and the metal round each hole
    for i, k in enumerate(np.linspace(4.45, 7.55, 6)):
        ends = []
        for s in (1, -1):
            uu = np.array([(k * step) if s > 0 else (NU - k * step)]); p = skin(uu, np.array([.875]), np.array([.026]))[0]; q = skin(uu, np.array([.875]), np.array([.2]))[0] - p; q /= np.linalg.norm(q); ends.append((p, q)); o = add("upper", f"eye{i}{s}", lathe(path([(.017, -.006), (.017, .006, .003), (.034, .007, .004), (.037, -.006)], 3), 24), "steel"); o.data.transform(Matrix.Translation(p) @ Vector((0, 0, 1)).rotation_difference(Vector(q)).to_matrix().to_4x4())
        (p, pn), (q, qn) = ends; m = (p + q) / 2 + np.array((.25, 0, .97)) * .055; ln = curve([p - pn * .03, p + pn * .020 + (m - p) * .06, p * .55 + m * .45 + np.array((.25, 0, .97)) * .034, m, q * .55 + m * .45 + np.array((.25, 0, .97)) * .034, q + qn * .020 + (m - q) * .06, q - qn * .03], 36); along = np.array((.97, 0, -.25))
        add("laces", f"lace{i}", ribbon(ln, along, pill(.048, .0125, 20, 3), lambda f: .62 + .38 * min(1, 7 * min(f, 1 - f)), lambda f: 1, uvs=True), "lace", sharp=80)
    return root


def shade(root):
    """how much sky every point sees, kept in the vertex colours"""
    sc = bpy.context.scene; sc.render.engine = "CYCLES"; sc.cycles.device = "CPU"; sc.cycles.samples = 96; sc.render.bake.target = "VERTEX_COLORS"; sc.render.bake.margin = 0
    if not sc.world: sc.world = bpy.data.worlds.new("w")
    sc.world.light_settings.distance = .55; hide = [o for o in root.children_recursive if o.type == "MESH" and o.name in ("crystal", "mouth", "airholes")]; parts = [o for o in root.children_recursive if o.type == "MESH"]
    for o in hide: o.hide_render = True
    for o in parts:
        c = o.data.color_attributes.new("Col", "FLOAT_COLOR", "POINT"); c.data.foreach_set("color", np.ones(len(c.data) * 4, "f")); o.data.color_attributes.active_color = c
    for o in parts:
        if o in hide: continue
        for x in parts: x.hide_render = x in hide or (root.name == "sneaker" and x.parent != o.parent)  # its layers come apart, so none may leave a shadow on another
        bpy.ops.object.select_all(action="DESELECT"); o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.bake(type="AO")
    for o in parts: o.hide_render = False
    return sum(len(o.data.vertices) for o in parts)


if __name__ == "__main__":
    out = os.path.abspath(sys.argv[1]); os.makedirs(out, exist_ok=True)
    for name in sys.argv[2:] or ["watch", "can", "sneaker"]:
        bpy.ops.wm.read_factory_settings(use_empty=True); MATS.clear(); root = globals()[name](); bpy.context.view_layer.update(); n = shade(root)
        bpy.ops.object.select_all(action="SELECT"); bpy.ops.export_scene.gltf(filepath=os.path.join(out, name + ".glb"), export_format="GLB", use_selection=True, export_yup=True, export_vertex_color="ACTIVE", export_materials="EXPORT", export_animations=False, export_apply=False); print(name, n, "points", os.path.getsize(os.path.join(out, name + ".glb")))
