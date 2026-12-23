# Generate the six Panayır props as orthographic renders, one rigid hinge per lid.
import bpy as b
import sys
from math import cos, sin, pi, radians
from mathutils import Vector
from pathlib import Path

# blender -b -t 6 --factory-startup -P render-fair-chests.py -- 0 /tmp/fair 10 400 {0..29}
# Arguments: tier, output directory, samples, square pixel size, frame indices.
args = sys.argv[sys.argv.index('--') + 1:]
tier = int(args[0])
root = Path(args[1])
root.mkdir(exist_ok=True, parents=True)
b.ops.wm.read_factory_settings(use_empty=True)
sc = b.context.scene
sc.render.engine = 'CYCLES'
sc.cycles.samples = int(args[2])
sc.cycles.use_denoising = True
sc.cycles.max_bounces = 4
sc.cycles.diffuse_bounces = 2
sc.cycles.glossy_bounces = 3
sc.render.use_persistent_data = True
sc.render.resolution_x = sc.render.resolution_y = int(args[3])
sc.render.resolution_percentage = 100
sc.render.film_transparent = True
sc.render.image_settings.file_format = 'PNG'
sc.render.image_settings.color_mode = 'RGBA'
sc.render.image_settings.compression = 18
sc.view_settings.view_transform = 'AgX'
sc.view_settings.look = 'AgX - Very High Contrast'
sc.world = b.data.worlds.new('Studio')
sc.world.color = (0.29, 0.31, 0.435)


def mat(name, col, metal=0, rough=0.35):
    m = b.data.materials.new(name)
    m.use_nodes = True
    f = m.node_tree.nodes['Principled BSDF'].inputs
    f['Base Color'].default_value = (*col, 1)
    f['Metallic'].default_value = metal
    f['Roughness'].default_value = rough
    f['Coat Weight'].default_value = 0.16 if rough < 0.5 else 0
    return m
paint = [(0.44, 0.006, 0.016), (0.025, 0.32, 0.07), (0.015, 0.23, 0.59), (0.64, 0.118, 0.006), (0.195, 0.021, 0.51), (0.71, 0.014, 0.19)][tier]
brass = (1, 0.49, 0.076) if tier != 2 else (0.61, 0.81, 1)
gold = mat('Brass', brass, 0.8, 0.225)
grip = mat('Highlights', (1, 0.7, 0.22) if tier != 2 else (0.83, 0.95, 1), 0.65, 0.175)
shell = mat('Lacquer', paint, 0.18, 0.28)
dark = mat('Carved', tuple((i * 0.43 for i in paint)), 0.19, 0.36)
lining = mat('Velvet', tuple((i * 0.2 for i in paint)), 0, 0.8)
shadow = mat('Keyslot', (0.038, 0.009, 0.005))
red = mat('Cranberry', (0.75, 0.001, 0.011), 0.25, 0.25)
satin = mat('Satin', (0.606, 0.002, 0.012) if tier != 5 else (0.79, 0.008, 0.121), 0.46, 0.28)
green = mat('Fir', (0.038, 0.196, 0.017), 0.1, 0.28)
snow = mat('Snow', (0.85, 0.95, 1), 0.08, 0.36)
cone = mat('Cone', (0.31, 0.073, 0.005), 0.22, 0.31)
jewel = mat('Enamel', [(0.98, 0.03, 0.01), (0.012, 0.34, 0.154), (0.01, 0.53, 1), (0.98, 0.04, 0.005), (0.6, 0.03, 1), (0.9, 0.019, 0.115)][tier], 0.47, 0.17)


def empty(name, p):
    o = b.data.objects.new(name, None)
    sc.collection.objects.link(o)
    o.location = p
    return o
hinge = empty('Hinge', (0, 0.96, 1.4))
# The modelling coordinates for every ornament refer to the closed chest.




def finish(o, p, m, rounding=0, top=False, rot=(0, 0, 0), smooth=False):
    o.location = p
    o.rotation_euler = rot
    if top:
        o.parent = hinge
        o.location = Vector(p) - hinge.location
    if m:
        o.data.materials.append(m)
    if rounding:
        bevel = o.modifiers.new('Rounded bevel', 'BEVEL')
        bevel.width = rounding
        bevel.segments = 4
        bevel.harden_normals = True
        o.modifiers.new('Faces', 'WEIGHTED_NORMAL')
    if smooth:
        for f in o.data.polygons:
            f.use_smooth = True
    return o


def block(p, d, m, r=0.04, top=False, rot=(0, 0, 0)):
    b.ops.mesh.primitive_cube_add(size=1)
    o = b.context.object
    for v in o.data.vertices:
        v.co = Vector([v.co[i] * d[i] for i in range(3)])
    return finish(o, p, m, r, top, rot)


def ball(p, d, m, top=False, rot=(0, 0, 0), faceted=False):
    b.ops.mesh.primitive_uv_sphere_add(segments=12 if faceted else 28, ring_count=6 if faceted else 16)
    o = b.context.object
    o.scale = d
    return finish(o, p, m, 0, top, rot, not faceted)


def mesh(name, vs, faces, p, m, top=False, r=0, smooth=False, rot=(0, 0, 0)):
    d = b.data.meshes.new(name)
    d.from_pydata(vs, [], faces)
    d.update()
    o = b.data.objects.new(name, d)
    sc.collection.objects.link(o)
    return finish(o, p, m, r, top, rot, smooth)


def arc(x, w, depth, h, m, r, base=1.56):
    pts = [(depth * cos(i * pi / 32), base + h * sin(i * pi / 32)) for i in range(33)]
    pts.extend([(-depth, 1.422), (depth, 1.422)])
    n = len(pts)
    vs = [(side * w * 0.5, y, z) for side in [-1, 1] for (y, z) in pts]
    faces = [tuple(reversed(range(n))), tuple(range(n, 2 * n))] + [(i, (i + 1) % n, (i + 1) % n + n, i + n) for i in range(n)]
    return mesh('Vault', vs, faces, (x, 0, 0), m, True, r)


def star(x, y, z, r, n, m, top=False):
    vs = [(0, -r * 0.41, 0), (0, 0.014, 0)]
    for i in range(2 * n):
        a = pi * i / n
        d = r * (0.5 if i % 2 else 1)
        vs.append((d * sin(a), 0, d * cos(a)))
    faces = []
    for i in range(n * 2):
        j = 2 + (i + 1) % (n * 2)
        faces.extend([(0, j, i + 2), (1, i + 2, j)])
    return mesh('Star', vs, faces, (x, y, z), m, top, 0.008)


def stud(x, y, z, t=False):
    ball((x, y, z), (0.064, 0.054, 0.064), grip, t)


def bow(z):
    for side in [-1, 1]:
        vs = []
        faces = []
        n = 48
        for j in range(n):
            t = 2 * pi * j / n
            x = side * (0.5 - 0.51 * cos(t))
            h = 0.161 - 0.171 * cos(t) + 0.278 * sin(t)
            for k in range(7):
                s = k / 6 - 0.5
                vs.append((x, -0.14 + s * (0.62 + 0.09 * x * side), z + h + 0.035 * cos(s * 2 * pi) * sin(t)))
        for j in range(n):
            for i in range(6):
                v = j * 7 + i
                w = (j + 1) % n * 7 + i
                faces.append((v, v + 1, w + 1, w))
        o = mesh('Silk fold', vs, faces, (0, 0, 0), satin, True, smooth=True)
        o.modifiers.new('Hem', 'SOLIDIFY').thickness = 0.06
        f = o.modifiers.new('Rounded edges', 'BEVEL')
        f.width = 0.021
        f.segments = 3
    ball((0, -0.17, z + 0.16), (0.24, 0.396, 0.215), satin, True)


def holly(x, y, z, top=False):
    for side in [-1, 1]:
        for i in range(3):
            ball((x + side * (0.22 + 0.026 * i), y + 0.032 * i, z + 0.104 * i), (0.265, 0.075, 0.097), green, top, (0, -side * (0.9 - i * 0.32), 0))
    for (dx, dz) in [(-0.11, 0), (0.11, 0), (0, 0.14)]:
        ball((x + dx, y - 0.073, z + dz), (0.124, 0.124, 0.124), red, top)


def pine(x, y, z, s, top=False):
    for j in range(5):
        for i in range(8):
            a = 2 * pi * (i + j % 2 * 0.5) / 8
            d = s * (0.12 + 0.16 * sin((j + 1) * pi / 6))
            ball((x + d * sin(a), y + d * cos(a), z + s * j * 0.14), (0.158 * s, 0.153 * s, 0.108 * s), cone, top, (0.46, 0, -a))
    if top:
        ball((x, y, z + 0.68 * s), (0.312 * s, 0.303 * s, 0.123 * s), snow, True)

# Recessed velvet floor, walls, planks, corner pieces and bezels.
block((0, 0, 0.18), (3.14, 1.94, 0.265), gold, 0.085)
block((0, 0, 0.78), (3.08, 1.84, 1.1), dark, 0.095)
for side in [-1, 1]:
    for i in range(7):
        block(((i - 3) * 0.4, 0.911 * side, 0.78), (0.398, 0.098, 1.03), shell, 0.038)
    for i in range(5):
        block((side * 1.504, (i - 2) * 0.33, 0.78), (0.125, 0.33, 1.03), shell, 0.043)
    for end in [-1, 1]:
        block((1.402 * end, side * 0.812, 0.765), (0.295, 0.342, 1.24), gold, 0.065)
        block((1.402 * end, side * 0.845, 0.199), (0.371, 0.38, 0.344), gold, 0.075)
        stud(1.402 * end, side * 1.03, 0.213)
    for x in [-1.4, 1.4]:
        for z in [0.49, 1.045]:
            stud(x, side * 0.977, z)
    block((0, side * 0.927, 1.295), (3.16, 0.195, 0.204), gold, 0.042)
    block((side * 1.495, 0, 1.295), (0.195, 1.92, 0.204), gold, 0.042)
    for i in range(-2, 3):
        stud(0.68 * i, side * 1.027, 1.295)
    for i in [-1, 0, 1]:
        stud(side * 1.589, 0.72 * i, 1.295)
    block((0, side * 0.952, 0.373), (2.59, 0.043, 0.04), grip, 0.016)
    for x in [-0.97, 0.97]:
        block((x, 0.934 * side, 0.757), (0.198, 0.135, 1.027), gold, 0.043)
        block((x, 0.996 * side, 0.757), (0.109, 0.025, 0.95), grip if tier != 5 else satin, 0.009)
block((0, 0, 1.29), (2.89, 1.71, 0.07), lining, 0.025)
block((0, 0, 1.514), (3.205, 2.052, 0.212), gold, 0.054, True)
block((0, 0, 1.405), (2.84, 1.702, 0.033), lining, 0.015, True)
block((0, 0, 1.389), (2.55, 1.427, 0.02), gold, 0.009, True)
block((0, 0, 1.374), (2.493, 1.375, 0.028), mat('Inlay', tuple((i * 0.48 for i in paint)), 0, 0.77), 0.012, True)
for x in [-0.88, -0.565, 0, 0.565, 0.88]:
    deco = star(x, 0, 1.349, 0.308 if not x else 0.129 if abs(x) < 0.7 else 0.074, 8 if not x else 4, grip, True)
    deco.rotation_euler.x = pi / 2
for side in [-1, 1]:
    for k in range(-4, 5):
        ball((0.273 * k, 0.56 * side, 1.358), (0.017, 0.017, 0.014), grip, True)
for side in [-1, 1]:
    for x in [-1.42, -0.62, 0.62, 1.42]:
        stud(x, side * 1.028, 1.52, True)
    for y in [-0.72, 0, 0.72]:
        stud(side * 1.6, y, 1.52, True)
arc(0, 3.09, 0.963, 0.68, shell, 0.06)
for side in [-1, 1]:
    arc(1.423 * side, 0.255, 0.99, 0.73, gold, 0.046)
    arc(0.97 * side, 0.21, 1, 0.743, gold, 0.04)
    arc(0.97 * side, 0.106, 1.01, 0.756, grip, 0.022)
    for i in range(5):
        a = (i + 1) * pi / 6
        stud(side * 1.553, 0.78 * cos(a), 1.54 + 0.525 * sin(a), True)
    ball((side * 1.537, 0, 1.82), (0.061, 0.244, 0.206), gold, True)
    ball((side * 1.586, 0, 1.82), (0.052, 0.176, 0.143), jewel, True, faceted=True)
    for y in [-0.61, 0, 0.61]:
        ball((side * 1.581, y, 0.774), (0.08, 0.133, 0.129), gold)
        ball((side * 1.639, y, 0.774), (0.044, 0.084, 0.084), grip)
if tier in [0, 3, 5]:
    bow(2.27)
    arc(0, 0.443, 0.986, 0.718, satin, 0.032)
if tier == 0:
    holly(0, -1.065, 0.474)
    ball((0, -1.063, 1.345), (0.356, 0.105, 0.34), gold, True)
    ball((0, -1.142, 1.345), (0.252, 0.072, 0.239), grip, True)
    ball((0, -1.207, 1.398), (0.098, 0.032, 0.094), shadow, True)
    block((0, -1.201, 1.28), (0.092, 0.05, 0.201), shadow, 0.017, True)
elif tier == 1:
    holly(0, -0.37, 2.353, True)
    pine(0, -0.148, 2.359, 1.14, True)
    for side in [-1, 1]:
        for k in range(4):
            ball((side * (0.417 + 0.062 * k), -0.21, 2.349), (0.474, 0.139, 0.094), green, True, (0, -side * (0.44 - k * 0.17), k * 0.38 * side))
        ball((side * 0.49, -0.495, 2.347), (0.119, 0.109, 0.128), red, True)
    holly(0, -1.038, 0.56)
    pine(0, -1.035, 0.685, 0.82)
elif tier == 2:
    for x in [-0.8, -0.4, 0, 0.4, 0.8]:
        ball((x, -0.13, 2.247), (0.44, 0.551, 0.154), snow, True)
    for j in range(6):
        t = j * pi / 3
        block((0.205 * sin(t), -0.745, 2.21 + 0.205 * cos(t)), (0.104, 0.09, 0.512), snow, 0.044, True, (0, t, 0))
        ball((0.417 * sin(t), -0.747, 2.21 + 0.417 * cos(t)), (0.076, 0.072, 0.078), snow, True)
    ball((0, -0.815, 2.21), (0.138, 0.132, 0.143), jewel, True, faceted=True)
    for i in range(6):
        a = i * pi / 3
        block((0.303 * sin(a), -1.079, 0.879 + 0.303 * cos(a)), (0.084, 0.084, 0.65), snow, 0.034, False, (0, a, 0))
        for side in [-1, 1]:
            t = a + side * 0.84
            block((0.345 * sin(a) + 0.134 * sin(t), -1.079, 0.879 + 0.345 * cos(a) + 0.134 * cos(t)), (0.074, 0.085, 0.305), snow, 0.03, False, (0, t, 0))
    ball((0, -1.129, 0.879), (0.19, 0.11, 0.19), jewel, False, faceted=True)
elif tier == 3:
    for side in [-1, 1]:
        block((side * 0.488, -1.023, 1.594), (0.225, 0.062, 0.793), satin, 0.028, True, (0.4, side * -0.53, 0))
    ball((0, -1.157, 0.589), (0.151, 0.15, 0.144), gold)
    ball((0, -1.16, 1.069), (0.451, 0.422, 0.5), gold)
    b.ops.mesh.primitive_cone_add(vertices=48, radius1=0.569, radius2=0.374, depth=0.546)
    finish(b.context.object, (0, -1.161, 0.926), gold, 0.069)
    b.ops.mesh.primitive_torus_add(major_radius=0.516, minor_radius=0.073)
    finish(b.context.object, (0, -1.162, 0.681), grip, smooth=True)
elif tier == 4:
    for x in [-0.59, 0.59]:
        for z in [0.535, 1.008]:
            star(x, -1.015, z, 0.127, 4, grip)
    star(0, -1.082, 0.944, 0.674, 8, gold)
    ball((0, -1.297, 0.944), (0.212, 0.09, 0.216), jewel, False, faceted=True)
    for side in [-1, 1]:
        for k in range(3):
            star((0.33 + 0.225 * k) * side, -0.885, 1.832, 0.116 - k * 0.02, 4, grip, True)
    ball((0, 0, 2.273), (0.532, 0.439, 0.204), gold, True)
    ball((0, 0, 2.412), (0.386, 0.392, 0.314), jewel, True, faceted=True)
else:
    holly(0, -0.443, 2.394, True)
    star(0, -1.051, 0.862, 0.552, 5, grip)
    for side in [-1, 1]:
        star(side * 0.655, -1.01, 0.815, 0.166, 5, grip)


def light(p, watts, size, col, target=(0, 0, 1.32), kind='AREA'):
    data = b.data.lights.new('Softbox', kind)
    data.energy = watts
    data.color = col
    if kind == 'AREA':
        data.shape = 'DISK'
        data.size = size
    else:
        data.shadow_soft_size = size
    o = b.data.objects.new('Lamp', data)
    sc.collection.objects.link(o)
    o.location = p
    o.rotation_euler = (Vector(target) - Vector(p)).to_track_quat('-Z', 'Y').to_euler()
    return data
light((-4, -4, 7), 514, 4, (1, 0.89, 0.735))
light((4, -4, 4.7), 374, 3.15, (1, 0.88, 0.81))
light((0, 3.7, 4.8), 634, 2.65, (0.81, 0.87, 1))
light((-1, -4, 0.66), 77, 2.1, (1, 0.58, 0.22))
lamp = light((0, 0, 1.655), 0, 0.32, (1, 0.47, 0.067), kind='POINT')
camdata = b.data.cameras.new('Fair')
camdata.type = 'ORTHO'
camdata.ortho_scale = 4.64
cam = b.data.objects.new('Portrait', camdata)
sc.collection.objects.link(cam)
sc.camera = cam
cam.location = (-4, -11.5, 5.76)
cam.rotation_euler = (Vector((0, 0, 1.792)) - cam.location).to_track_quat('-Z', 'Y').to_euler()

# At 60 Hz, the first 23 samples swing the lid up. The last seven damp its rebound.
for frame in map(int, args[4:]):
    p = min(frame / 22, 1)
    angle = 86 * (1 - cos(p * pi)) * 0.5 if frame <= 22 else [85.2, 83.5, 81.4, 79.8, 79.4, 79.8, 80.1][frame - 23]
    hinge.rotation_euler.x = -radians(angle)
    lamp.specular_factor = 0
    lamp.energy = 0 if frame < 3 else min(1, (frame - 3) / 11) * 79
    sc.render.filepath = str(root / f'{tier}-{frame:02}.png')
    b.ops.render.render(write_still=True)
