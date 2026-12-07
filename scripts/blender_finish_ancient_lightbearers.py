import bpy, bmesh, os, math
from mathutils import Euler, Vector, Matrix

IN_DIR  = r"d:\Downloads\ismoringa\movie_production\models"
OUT_WEB = r"d:\Downloads\ismoringa\assets\models"
QA_DIR  = r"C:\Users\chris\.gemini\antigravity\brain\43c2e11c-a0d0-4b36-826e-3254e4a8e6f3"
os.makedirs(OUT_WEB, exist_ok=True)

HEROES = [
    ("blaze", "blaze_rigged.glb", "ancient-blaze.glb", "sword",     (1.0, 0.48, 0.05, 1.0)),
    ("frost", "frost_rigged.glb", "ancient-frost.glb", "crystal",   (0.28, 0.88, 1.0, 1.0)),
    ("shock", "shock_rigged.glb", "ancient-shock.glb", "lightning", (1.0, 0.92, 0.25, 1.0)),
    ("aqua",  "aqua_rigged.glb",  "ancient-aqua.glb",  "water",     (0.10, 0.86, 0.92, 1.0)),
    ("terra", "terra_rigged.glb", "ancient-terra.glb", "leaf",      (0.16, 0.88, 0.28, 1.0)),
    ("gale",  "gale_rigged.glb",  "ancient-gale.glb",  "wind",      (0.60, 0.98, 0.28, 1.0)),
]

def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)

def make_emissive_mat(name, rgba, strength=3.8, roughness=0.18, alpha=1.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = rgba
    bsdf.inputs["Roughness"].default_value = roughness
    if "Emission Color" in bsdf.inputs:
        bsdf.inputs["Emission Color"].default_value = rgba
        bsdf.inputs["Emission Strength"].default_value = strength
    if alpha < 1.0 and "Alpha" in bsdf.inputs:
        bsdf.inputs["Alpha"].default_value = alpha
        mat.blend_method = 'BLEND'
    return mat

def make_metal_mat(name, rgba=(0.95, 0.72, 0.18, 1.0), metallic=0.9, roughness=0.22):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = rgba
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    return mat

def add_curve_tube(name, points, radius, mat, taper=True):
    curve_data = bpy.data.curves.new(name=name + "_Curve", type='CURVE')
    curve_data.dimensions = '3D'
    curve_data.bevel_depth = radius
    curve_data.bevel_resolution = 4
    curve_data.use_fill_caps = True
    spline = curve_data.splines.new('POLY')
    spline.points.add(len(points) - 1)
    for i, pt in enumerate(points):
        w = 1.0
        spline.points[i].co = (pt[0], pt[1], pt[2], w)
        if taper:
            frac = i / max(1, len(points) - 1)
            spline.points[i].radius = max(0.15, 1.0 - 0.82 * frac)
    obj = bpy.data.objects.new(name, curve_data)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat)
    bpy.ops.object.select_all(action='DESELECT')
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.convert(target='MESH')
    return bpy.context.active_object

def build_diamond_blade(name, length, width, thickness, mat, z_start=0.0):
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    # Cross sections along +Z: base, mid-wide, upper-taper, tip
    sections = [
        (z_start,                 width * 0.82, thickness),
        (z_start + length * 0.18, width * 1.00, thickness * 1.05),
        (z_start + length * 0.76, width * 0.72, thickness * 0.78),
        (z_start + length * 0.92, width * 0.34, thickness * 0.42),
    ]
    rings = []
    for z, w, t in sections:
        v0 = bm.verts.new(( w,  0.0, z))
        v1 = bm.verts.new((0.0,  t,  z))
        v2 = bm.verts.new((-w,  0.0, z))
        v3 = bm.verts.new((0.0, -t,  z))
        rings.append([v0, v1, v2, v3])
    tip = bm.verts.new((0.0, 0.0, z_start + length))
    # Cap base
    bm.faces.new(rings[0][::-1])
    # Side quads
    for r_i in range(len(rings) - 1):
        rA, rB = rings[r_i], rings[r_i + 1]
        for k in range(4):
            bm.faces.new((rA[k], rA[(k + 1) % 4], rB[(k + 1) % 4], rB[k]))
    # Tip triangles
    rLast = rings[-1]
    for k in range(4):
        bm.faces.new((rLast[k], rLast[(k + 1) % 4], tip))
    bm.normal_update()
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat)
    return obj

def find_bone(arm, substrs):
    for b in arm.pose.bones:
        low = b.name.lower()
        if any(s in low for s in substrs):
            return b
    return None

def attach_prop(arm, hand_bone, prop_type, rgba):
    """Build sculpted, glowing signature 3D hero weapon/flow and bone-parent to RightHand."""
    objs = []

    if prop_type == "sword":
        mat_gold   = make_metal_mat("Mat_Blaze_Gold", (0.98, 0.72, 0.14, 1.0), 0.92, 0.18)
        mat_grip   = make_metal_mat("Mat_Blaze_Grip", (0.26, 0.07, 0.04, 1.0), 0.15, 0.65)
        mat_blade  = make_emissive_mat("Mat_Blaze_BladeCore", (1.0, 0.85, 0.18, 1.0), strength=2.4, roughness=0.12)
        mat_flame1 = make_emissive_mat("Mat_Blaze_FlameGold", (1.0, 0.52, 0.02, 1.0), strength=2.6, roughness=0.14)
        mat_flame2 = make_emissive_mat("Mat_Blaze_FlameOrange", (1.0, 0.22, 0.0, 1.0), strength=2.5, roughness=0.16)
        mat_flame3 = make_emissive_mat("Mat_Blaze_FlameDeep", (0.92, 0.08, 0.0, 1.0), strength=2.2, roughness=0.20)

        # Pommel gem
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=0.026, location=(0, 0, -0.10))
        pom = bpy.context.active_object; pom.data.materials.append(mat_gold); objs.append(pom)
        # Leather grip centered at Z=0 so closed fist wraps right around it!
        bpy.ops.mesh.primitive_cylinder_add(vertices=14, radius=0.018, depth=0.17, location=(0, 0, 0.0))
        grip = bpy.context.active_object; grip.data.materials.append(mat_grip); objs.append(grip)
        # Swept Winged Golden Crossguard (book-accurate curved gold wings!)
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=0.032, location=(0, 0, 0.09))
        hub = bpy.context.active_object; hub.scale = (1.35, 0.78, 0.85); hub.data.materials.append(mat_gold); objs.append(hub)
        for side in (-1, 1):
            wing = add_curve_tube(
                f"Blaze_Guard_Wing_{side}",
                [(side * 0.015, 0, 0.09), (side * 0.080, 0, 0.105), (side * 0.145, 0, 0.145)],
                radius=0.017, mat=mat_gold, taper=True
            )
            objs.append(wing)
        # Bright White-Gold Inner Fire Blade Core
        blade = build_diamond_blade("Blaze_Blade", length=0.68, width=0.052, thickness=0.018, mat=mat_blade, z_start=0.10)
        objs.append(blade)
        # Lush Outer Fiery Orange Flame Envelope (wider translucent-style diamond aura hugging the blade)
        aura = build_diamond_blade("Blaze_Orange_Aura", length=0.74, width=0.082, thickness=0.012, mat=mat_flame2, z_start=0.11)
        objs.append(aura)
        # 12 Full, Sculpted Sweeping Orange & Gold Flame Plumes (matching Blaze's book sword!)
        flame_specs = [
            ( 1, 0.13, 0.36,  0.105,  0.026, 0.032, mat_flame2),
            (-1, 0.15, 0.39, -0.105, -0.026, 0.032, mat_flame2),
            ( 1, 0.25, 0.52,  0.115, -0.024, 0.030, mat_flame1),
            (-1, 0.28, 0.55, -0.115,  0.024, 0.030, mat_flame1),
            ( 1, 0.40, 0.68,  0.095,  0.026, 0.026, mat_flame2),
            (-1, 0.44, 0.72, -0.095, -0.026, 0.026, mat_flame2),
            ( 1, 0.20, 0.46,  0.130,  0.014, 0.020, mat_flame3),
            (-1, 0.24, 0.50, -0.130, -0.014, 0.020, mat_flame3),
            ( 1, 0.52, 0.78,  0.072, -0.018, 0.022, mat_flame3),
            (-1, 0.55, 0.80, -0.072,  0.018, 0.022, mat_flame3),
            ( 0, 0.58, 0.88,  0.024,  0.018, 0.024, mat_flame1),
            ( 0, 0.62, 0.92, -0.026, -0.016, 0.018, mat_flame2),
        ]
        for idx, (s, z0, z1, fx, cy, rad, fmat) in enumerate(flame_specs):
            zm1 = z0 + (z1 - z0) * 0.36
            zm2 = z0 + (z1 - z0) * 0.70
            pts = [
                (s * 0.024, 0.0, z0),
                (fx * 0.82, cy, zm1),
                (fx * 1.05, -cy * 0.55, zm2),
                (fx * 0.32, cy * 0.35, z1),
            ]
            objs.append(add_curve_tube(f"Blaze_Flame_{idx}", pts, radius=rad, mat=fmat, taper=True))
        # Floating glowing orange & gold ember sparks
        for idx, (ex, ey, ez) in enumerate([(0.14, 0.04, 0.34), (-0.14, -0.03, 0.46), (0.11, -0.05, 0.62), (-0.10, 0.05, 0.74), (0.03, 0.04, 0.90), (-0.05, -0.04, 0.82)]):
            bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=0.015, location=(ex, ey, ez))
            sp = bpy.context.active_object; sp.data.materials.append(mat_flame2 if idx % 2 else mat_flame1); objs.append(sp)

    elif prop_type == "crystal":
        mat_ice1 = make_emissive_mat("Mat_Frost_Core",  (0.65, 0.96, 1.0, 1.0), strength=4.2, roughness=0.08)
        mat_ice2 = make_emissive_mat("Mat_Frost_Prism", (0.18, 0.78, 1.0, 1.0), strength=3.4, roughness=0.10)
        # Main faceted hexagonal starlight crystal spire + 4 angled side crystals
        objs.append(build_diamond_blade("Frost_MainSpire", length=0.36, width=0.055, thickness=0.055, mat=mat_ice1, z_start=0.0))
        for idx, (ang, ln, w) in enumerate([(0.55, 0.24, 0.036), (-0.55, 0.24, 0.036), (0.35, 0.20, 0.030), (-0.35, 0.20, 0.030)]):
            sh = build_diamond_blade(f"Frost_Side_{idx}", length=ln, width=w, thickness=w, mat=mat_ice2, z_start=0.02)
            sh.rotation_euler = Euler((ang if idx >= 2 else 0.0, ang if idx < 2 else 0.0, idx * 1.1), 'XYZ')
            objs.append(sh)
        # Orbiting ice snow-diamonds
        for k in range(6):
            a = k * (2 * math.pi / 6)
            bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=0.016, location=(math.cos(a)*0.13, math.sin(a)*0.13, 0.16 + (k%2)*0.08))
            d = bpy.context.active_object; d.scale = (0.7, 0.7, 1.6); d.data.materials.append(mat_ice1); objs.append(d)

    elif prop_type == "lightning":
        mat_bolt1 = make_emissive_mat("Mat_Shock_White", (1.0, 0.99, 0.82, 1.0), strength=5.5, roughness=0.1)
        mat_bolt2 = make_emissive_mat("Mat_Shock_Gold",  (1.0, 0.82, 0.08, 1.0), strength=4.6, roughness=0.12)
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=0.048, location=(0, 0, 0.10))
        core = bpy.context.active_object; core.data.materials.append(mat_bolt1); objs.append(core)
        # 4 jagged forked 3D lightning bolts crackling outward
        bolts = [
            [(0,0,0.10), (0.05,0.02,0.20), (-0.03,0.04,0.30), (0.06,-0.02,0.42), (0.01,0.02,0.54)],
            [(0,0,0.10), (-0.06,-0.02,0.18), (0.02,-0.05,0.28), (-0.08,0.01,0.38), (-0.03,-0.02,0.48)],
            [(0,0,0.10), (0.07,-0.04,0.14), (0.12,0.03,0.22), (0.08,0.06,0.32)],
            [(0,0,0.10), (-0.07,0.04,0.15), (-0.12,-0.03,0.24), (-0.07,-0.06,0.34)],
        ]
        for idx, pts in enumerate(bolts):
            objs.append(add_curve_tube(f"Shock_Bolt_{idx}", pts, radius=0.014 if idx < 2 else 0.010, mat=mat_bolt2 if idx % 2 else mat_bolt1, taper=True))

    elif prop_type == "water":
        mat_w1 = make_emissive_mat("Mat_Aqua_Wave", (0.08, 0.84, 0.94, 1.0), strength=3.6, roughness=0.06)
        mat_w2 = make_emissive_mat("Mat_Aqua_Foam", (0.68, 0.98, 1.0, 1.0), strength=4.4, roughness=0.06)
        # Twin graceful 3D spiral water ribbons curling upward
        for s_idx, phase in enumerate([0.0, math.pi]):
            pts = []
            for k in range(18):
                frac = k / 17.0
                ang = phase + frac * math.pi * 2.6
                rad = 0.04 + 0.095 * math.sin(frac * math.pi)
                pts.append((math.cos(ang) * rad, math.sin(ang) * rad, 0.04 + frac * 0.42))
            objs.append(add_curve_tube(f"Aqua_Ribbon_{s_idx}", pts, radius=0.018, mat=mat_w1 if s_idx == 0 else mat_w2, taper=True))
        for k in range(6):
            a = k * (2 * math.pi / 6)
            bpy.ops.mesh.primitive_uv_sphere_add(segments=10, ring_count=8, radius=0.015, location=(math.cos(a)*0.12, math.sin(a)*0.12, 0.14 + k*0.045))
            dr = bpy.context.active_object; dr.data.materials.append(mat_w2); objs.append(dr)

    elif prop_type == "leaf":
        mat_stem = make_metal_mat("Mat_Terra_Stem", (0.16, 0.52, 0.14, 1.0), 0.2, 0.45)
        mat_leaf = make_emissive_mat("Mat_Terra_Leaf", (0.14, 0.88, 0.28, 1.0), strength=3.2, roughness=0.20)
        mat_vein = make_emissive_mat("Mat_Terra_GoldVein", (0.98, 0.88, 0.28, 1.0), strength=4.2, roughness=0.15)
        # Curved Moringa branch stem + central midrib
        objs.append(add_curve_tube("Terra_Stem", [(0,0,-0.08), (0,0.01,0.12), (0,0.03,0.36), (0,0.02,0.58)], radius=0.014, mat=mat_stem, taper=True))
        # Main glowing emerald Moringa leaf blade + 4 side leaflets (iconic compound Moringa leaf!)
        main_leaf = build_diamond_blade("Terra_MainLeaf", length=0.38, width=0.11, thickness=0.016, mat=mat_leaf, z_start=0.22)
        objs.append(main_leaf)
        objs.append(add_curve_tube("Terra_Midrib", [(0,0.016,0.22), (0,0.020,0.40), (0,0.010,0.57)], radius=0.008, mat=mat_vein, taper=True))
        for side in (-1, 1):
            for row_i, (z_off, sc) in enumerate([(0.14, 0.72), (0.28, 0.62)]):
                lf = build_diamond_blade(f"Terra_Leaflet_{side}_{row_i}", length=0.22*sc, width=0.075*sc, thickness=0.012, mat=mat_leaf, z_start=0.0)
                lf.location = (side * 0.04, 0.01, z_off)
                lf.rotation_euler = Euler((0.0, side * math.radians(42), 0.0), 'XYZ')
                objs.append(lf)
        # Floating golden Moringa seed-spores
        for sx, sy, sz in [(0.14, 0.05, 0.34), (-0.14, -0.04, 0.42), (0.09, -0.05, 0.56)]:
            bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=0.014, location=(sx, sy, sz))
            sp = bpy.context.active_object; sp.data.materials.append(mat_vein); objs.append(sp)

    else:  # wind (Gale)
        mat_g1 = make_emissive_mat("Mat_Gale_Wind", (0.62, 0.98, 0.32, 1.0), strength=3.8, roughness=0.12)
        mat_g2 = make_emissive_mat("Mat_Gale_Gold", (0.98, 0.94, 0.45, 1.0), strength=4.4, roughness=0.12)
        # 3 ascending aerodynamic vortex wind ribbons
        for s_idx, phase in enumerate([0.0, 2.1, 4.2]):
            pts = []
            for k in range(20):
                frac = k / 19.0
                ang = phase + frac * math.pi * 3.0
                rad = 0.035 + 0.13 * frac
                pts.append((math.cos(ang) * rad, math.sin(ang) * rad, 0.03 + frac * 0.46))
            objs.append(add_curve_tube(f"Gale_Vortex_{s_idx}", pts, radius=0.013, mat=mat_g1 if s_idx != 1 else mat_g2, taper=True))
        # Floating glowing leaves caught in the breeze
        for k in range(5):
            a = k * (2 * math.pi / 5)
            lf = build_diamond_blade(f"Gale_Leaf_{k}", length=0.07, width=0.028, thickness=0.006, mat=mat_g2, z_start=0.0)
            lf.location = (math.cos(a)*0.14, math.sin(a)*0.14, 0.15 + k*0.06)
            lf.rotation_euler = Euler((0.5, k * 0.9, a), 'XYZ')
            objs.append(lf)

    # Join all sculpted prop parts into one clean mesh and bone-parent cleanly in palm!
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    if len(objs) > 1:
        bpy.ops.object.join()
    prop = bpy.context.active_object
    prop.name = f"Hero_Prop_{prop_type}"
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)

    # Orient naturally right inside the closed palm grip!
    prop.parent = arm
    prop.parent_type = 'BONE'
    prop.parent_bone = hand_bone.name
    prop.matrix_parent_inverse = (arm.matrix_world @ hand_bone.matrix).inverted()
    # Seat hilt squarely INSIDE the palm (dropped down so fingers wrap against the leather grip!)
    palm_center = (arm.matrix_world @ hand_bone.head).lerp(arm.matrix_world @ hand_bone.tail, 0.48)
    prop.location = palm_center + Vector((0.02, -0.015, -0.055))
    # Point weapon cleanly up-and-out along the heroic grip angle!
    prop.rotation_euler = Euler((math.radians(-68), math.radians(14), math.radians(-12)), 'XYZ')
    return prop

def build_nla_clips(arm, grip_right_hand=True):
    hips   = find_bone(arm, ["hips"])
    spine  = find_bone(arm, ["spine2", "spine1", "spine"])
    head   = find_bone(arm, ["head"])
    l_arm  = find_bone(arm, ["leftarm", "arm_l"])
    r_arm  = find_bone(arm, ["rightarm", "arm_r"])
    l_fore = find_bone(arm, ["leftforearm", "forearm_l"])
    r_fore = find_bone(arm, ["rightforearm", "forearm_r"])

    # Collect right-hand finger bones so Blaze/Terra physically GRASP their weapon handle!
    finger_bones = []
    thumb_bones = []
    for b in arm.pose.bones:
        low = b.name.lower()
        if "righthand" in low or "hand_r" in low:
            if any(k in low for k in ["index", "middle", "ring", "pinky"]):
                finger_bones.append(b)
            elif "thumb" in low:
                thumb_bones.append(b)

    all_bones = [b for b in [hips, spine, head, l_arm, r_arm, l_fore, r_fore] if b] + finger_bones + thumb_bones
    for b in all_bones:
        b.rotation_mode = 'XYZ'

    def set_hero_a_pose():
        if l_arm:  l_arm.rotation_euler  = Euler((0.0, 0.0, math.radians(-52)), 'XYZ')
        if r_arm:  r_arm.rotation_euler  = Euler((math.radians(-18), 0.0, math.radians(44)), 'XYZ')
        if l_fore: l_fore.rotation_euler = Euler((0.0, math.radians(16), 0.0), 'XYZ')
        if r_fore: r_fore.rotation_euler = Euler((math.radians(-22), math.radians(-24), 0.0), 'XYZ')
        if spine:  spine.rotation_euler  = Euler((0.0, 0.0, 0.0), 'XYZ')
        if head:   head.rotation_euler   = Euler((0.0, 0.0, 0.0), 'XYZ')
        if hips:   hips.rotation_euler   = Euler((0.0, 0.0, 0.0), 'XYZ')
        # Curl right-hand fingers into a firm heroic fist around the hilt!
        curl_deg = 68.0 if grip_right_hand else 32.0
        for fb in finger_bones:
            fb.rotation_euler = Euler((math.radians(curl_deg), 0.0, 0.0), 'XYZ')
        for tb in thumb_bones:
            tb.rotation_euler = Euler((math.radians(24.0), math.radians(32.0), math.radians(-28.0)), 'XYZ')

    def key_all(frame):
        for b in all_bones:
            b.keyframe_insert(data_path="rotation_euler", frame=frame)

    if not arm.animation_data:
        arm.animation_data_create()
    for tr in list(arm.animation_data.nla_tracks):
        arm.animation_data.nla_tracks.remove(tr)

    # 1. Idle_Breathe (1..60)
    act1 = bpy.data.actions.new("Idle_Breathe")
    arm.animation_data.action = act1
    set_hero_a_pose(); key_all(1); key_all(60)
    if spine: spine.rotation_euler = Euler((math.radians(-4), 0, 0), 'XYZ')
    if head:  head.rotation_euler  = Euler((math.radians(3), math.radians(5), 0), 'XYZ')
    if l_arm: l_arm.rotation_euler = Euler((0, 0, math.radians(-46)), 'XYZ')
    if r_arm: r_arm.rotation_euler = Euler((math.radians(-18), 0, math.radians(40)), 'XYZ')
    key_all(30)
    tr1 = arm.animation_data.nla_tracks.new(); tr1.name = "Idle_Breathe"
    tr1.strips.new("Idle_Breathe", 1, act1)

    # 2. Talk_Whisper (1..48)
    act2 = bpy.data.actions.new("Talk_Whisper")
    arm.animation_data.action = act2
    set_hero_a_pose(); key_all(1); key_all(48)
    if head:  head.rotation_euler  = Euler((math.radians(-8), math.radians(-8), 0), 'XYZ')
    if r_arm: r_arm.rotation_euler = Euler((math.radians(-26), 0, math.radians(34)), 'XYZ')
    key_all(16)
    if head:  head.rotation_euler  = Euler((math.radians(5), math.radians(8), 0), 'XYZ')
    if l_arm: l_arm.rotation_euler = Euler((math.radians(-18), 0, math.radians(-38)), 'XYZ')
    key_all(32)
    tr2 = arm.animation_data.nla_tracks.new(); tr2.name = "Talk_Whisper"
    tr2.strips.new("Talk_Whisper", 1, act2)

    # 3. Celebrate_Twirl (1..48)
    act3 = bpy.data.actions.new("Celebrate_Twirl")
    arm.animation_data.action = act3
    set_hero_a_pose(); key_all(1); key_all(48)
    if hips:  hips.rotation_euler  = Euler((0, math.radians(180), 0), 'XYZ')
    if l_arm: l_arm.rotation_euler = Euler((0, 0, math.radians(-15)), 'XYZ')
    if r_arm: r_arm.rotation_euler = Euler((math.radians(-30), 0, math.radians(15)), 'XYZ')
    key_all(24)
    if hips:  hips.rotation_euler  = Euler((0, math.radians(360), 0), 'XYZ')
    key_all(48)
    tr3 = arm.animation_data.nla_tracks.new(); tr3.name = "Celebrate_Twirl"
    tr3.strips.new("Celebrate_Twirl", 1, act3)

    arm.animation_data.action = act1

def render_qa_preview(hero_id):
    scene = bpy.context.scene
    scene.render.engine = 'BLENDER_EEVEE'
    scene.render.resolution_x = 640
    scene.render.resolution_y = 640
    scene.render.film_transparent = True
    bpy.ops.object.light_add(type='SUN', location=(0.5, -4.0, 3.0), rotation=(math.radians(65), 0, 0))
    bpy.context.active_object.data.energy = 3.8
    bpy.ops.object.camera_add(location=(0.15, -2.55, 0.95), rotation=(math.radians(84), 0, math.radians(4)))
    scene.camera = bpy.context.active_object
    scene.frame_set(15)
    out_png = os.path.join(QA_DIR, f"qa_3d_{hero_id}.png")
    scene.render.filepath = out_png
    bpy.ops.render.render(write_still=True)
    print(f"  QA RENDER SAVED: {out_png}")

for hero_id, in_glb, out_glb, prop_type, rgba in HEROES:
    in_path = os.path.join(IN_DIR, in_glb)
    out_path = os.path.join(OUT_WEB, out_glb)
    print(f"\n=== PROCESSING {hero_id.upper()} ({prop_type}) ===")
    clear_scene()
    bpy.ops.import_scene.gltf(filepath=in_path)

    arm = next((o for o in bpy.data.objects if o.type == 'ARMATURE'), None)
    if not arm:
        print(f"ERROR: No armature in {in_glb}")
        continue

    hand_bone = find_bone(arm, ["righthand", "hand_r"])
    if hand_bone:
        attach_prop(arm, hand_bone, prop_type, rgba)
    build_nla_clips(arm, grip_right_hand=(prop_type in ("sword", "leaf")))

    # Export WebP-compressed GLB
    bpy.ops.export_scene.gltf(
        filepath=out_path,
        export_format='GLB',
        export_image_format='WEBP',
        export_image_quality=82,
        export_animations=True,
        export_nla_strips=True,
    )
    print(f"EXPORTED: {out_path} ({os.path.getsize(out_path)/1048576:.2f} MB)")

    # Render QA snapshots for Blaze & Terra so we visually verify BEFORE deploying!
    if hero_id in ("blaze", "terra"):
        render_qa_preview(hero_id)

print("\nALL_6_ANCIENT_3D_MODELS_UPGRADED!")
