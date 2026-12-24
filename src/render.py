"""Renders van de Pico 2 met Blender (zonder venster):
blender -b -P src/render.py -- <map met stl + scene.json> <uitvoer.png>
scene.json: { delen: [{stl, kleur, ruw, glas}], camera: [x,y,z], doel: [x,y,z], lens, breed, hoog }"""
import bpy, json, math, os, sys
from mathutils import Vector

bron, uit = sys.argv[sys.argv.index('--') + 1:][:2]
cfg = json.load(open(os.path.join(bron, 'scene.json'), encoding='utf-8'))
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene


def mat(naam, kleur, ruw=0.45, alpha=1.0):
    m = bpy.data.materials.new(naam)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*kleur, 1)
    b.inputs['Roughness'].default_value = ruw
    b.inputs['Alpha'].default_value = alpha
    if alpha < 1:
        m.surface_render_method = 'BLENDED'
        m.use_transparency_overlap = False
    return m


for d in cfg['delen']:
    bpy.ops.wm.stl_import(filepath=os.path.join(bron, d['stl']), global_scale=0.01)
    o = bpy.context.selected_objects[0]
    o.data.materials.append(mat(d['stl'], d['kleur'], d.get('ruw', 0.45), d.get('alpha', 1.0)))
    o.data.shade_flat()

doel = Vector(cfg['doel']) * 0.01
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam'))
sc.collection.objects.link(cam)
cam.location = Vector(cfg['camera']) * 0.01
cam.rotation_euler = (doel - cam.location).to_track_quat('-Z', 'Y').to_euler()
cam.data.lens = cfg.get('lens', 60)
cam.data.clip_end = 200
if cfg.get('ortho'):
    cam.data.type = 'ORTHO'
    cam.data.ortho_scale = cfg['ortho'] * 0.01
sc.camera = cam

richting = (cam.location - doel).normalized()
zij = Vector((-richting.y, richting.x, 0)).normalized()
for plek, kracht, maat in ((richting * 5 + zij * 4 + Vector((0, 0, 5)), 200, 4), (richting * 4 - zij * 5 + Vector((0, 0, 2)), 60, 5), (-richting * 5 + Vector((0, 0, 5)), 120, 3)):
    l = bpy.data.objects.new('l', bpy.data.lights.new('l', 'AREA'))
    l.data.energy, l.data.size = kracht, maat
    l.location = doel + plek
    l.rotation_euler = (-plek).to_track_quat('-Z', 'Y').to_euler()
    sc.collection.objects.link(l)
w = bpy.data.worlds.new('w')
w.use_nodes = True
w.node_tree.nodes['Background'].inputs[0].default_value = (0.93, 0.94, 0.95, 1)
w.node_tree.nodes['Background'].inputs[1].default_value = 0.6
sc.world = w
sc.render.engine = 'BLENDER_EEVEE_NEXT'
sc.eevee.taa_render_samples = 48
sc.eevee.use_raytracing = True
sc.view_settings.view_transform = 'Standard'
sc.render.resolution_x, sc.render.resolution_y = cfg.get('breed', 1500), cfg.get('hoog', 1100)
sc.render.film_transparent = False
sc.render.filepath = os.path.abspath(uit)
bpy.ops.render.render(write_still=True)
