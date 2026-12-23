#!/usr/bin/env python3
"""
Blender 5.4 Cycles Cinema Path-Tracing Renderer (`scripts/cycles-cinema-renderer.py`)

Invoked by `node scripts/render-rebirth-cycles.mjs`:
  blender -b --python scripts/cycles-cinema-renderer.py -- <frames_spec.json> <assets_dir> <out_frames_dir>

Features:
  - True Random Walk Subsurface Scattering (SSS) on East Asian skin + multi-scale organic mottling
    + Ambient Occlusion crevice shading + micro-pore roughness (0.56..0.76) & micro-pore bump.
  - True refractive Glass Cornea (`Transmission=1.0, IOR=1.376`) over photographic iris.
  - Matte wool/cotton tailored suits (`Sheen=0.45, Roughness=0.86`) & feathered alpha hair raytracing.
  - Rembrandt 3-Point Cinema Softbox AREA lighting tuned per era (`2009_cold`, `2026_cyber`, `1987_kodak`, `1994_amber`, `watch_vortex`).
  - Physical Camera Depth of Field (`use_dof=True`), AgX Filmic color management, and OpenImageDenoise (OIDN).
  - Persistent BVH/texture cache (`use_persistent_data=True`) for fast multi-frame sequence rendering.
"""
import json
import math
import os
import sys
import time
import bmesh
import bpy
from mathutils import Euler, Matrix, Quaternion, Vector


def parse_args():
    if "--" not in sys.argv:
        raise RuntimeError("Usage: blender -b --python cycles-cinema-renderer.py -- <spec.json> <assets_dir> <out_dir>")
    idx = sys.argv.index("--") + 1
    return sys.argv[idx], sys.argv[idx + 1], sys.argv[idx + 2]


def gltf_to_blender_pos(xyz):
    """Convert Three.js / glTF Y-up `(x, y, z)` to Blender Z-up `(x, -z, y)`."""
    return Vector((float(xyz[0]), -float(xyz[2]), float(xyz[1])))


def hex_to_linear_rgb(h: str):
    h = (h or "#cccccc").lstrip("#")
    if len(h) == 3:
        h = "".join(c * 2 for c in h)
    vals = [int(h[i : i + 2], 16) / 255.0 for i in (0, 2, 4)]
    return tuple((c / 12.92) if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in vals)


def make_mat(name: str, color_hex: str, roughness: float = 0.72, metallic: float = 0.0, emission: float = 0.0, alpha: float = 1.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    rgb = hex_to_linear_rgb(color_hex)
    if bsdf:
        bsdf.inputs["Base Color"].default_value = (*rgb, 1.0)
        bsdf.inputs["Roughness"].default_value = roughness
        bsdf.inputs["Metallic"].default_value = metallic
        if "Alpha" in bsdf.inputs:
            bsdf.inputs["Alpha"].default_value = alpha
        if emission > 0 and "Emission Color" in bsdf.inputs:
            bsdf.inputs["Emission Color"].default_value = (*rgb, 1.0)
            bsdf.inputs["Emission Strength"].default_value = emission
    return mat


def add_box(parent, name, center_gltf, size_gltf, mat, rot_y_gltf=0.0):
    """Create a beveled box in Blender Z-up coordinates given glTF Y-up center & size."""
    mesh = bpy.data.meshes.new(name + "_m")
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(obj)
    obj.parent = parent
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    sx, sy, sz = size_gltf[0], size_gltf[2], size_gltf[1]
    bmesh.ops.scale(bm, vec=(sx, sy, sz), verts=bm.verts)
    if min(sx, sy, sz) > 0.03:
        bmesh.ops.bevel(bm, geom=list(bm.edges), offset=min(0.012, min(sx, sy, sz) * 0.15), segments=2, affect="EDGES")
    bm.to_mesh(mesh)
    bm.free()
    obj.location = gltf_to_blender_pos(center_gltf)
    obj.rotation_euler = (0.0, 0.0, rot_y_gltf)
    obj.data.materials.append(mat)
    return obj


def add_cyl(parent, name, center_gltf, radius, height, mat, segs=24):
    mesh = bpy.data.meshes.new(name + "_m")
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(obj)
    obj.parent = parent
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=segs, radius1=radius, radius2=radius, depth=height)
    bm.to_mesh(mesh)
    bm.free()
    obj.location = gltf_to_blender_pos(center_gltf)
    obj.data.materials.append(mat)
    for p in mesh.polygons:
        p.use_smooth = True
    return obj


def upgrade_cycles_materials():
    """Upgrade all imported GLB materials to Hollywood Cycles Path-Tracing shaders."""
    for mat in bpy.data.materials:
        if not mat.node_tree:
            continue
        nt = mat.node_tree
        bsdf = nt.nodes.get("Principled BSDF")
        if not bsdf:
            continue
        mn = mat.name.lower()

        if mn.endswith(".body"):
            # True Cycles Random Walk Subsurface Scattering + Organic Skin Mottling + Crevice AO + Micro-Pores!
            for l in list(nt.links):
                if l.to_node == bsdf and l.to_socket.name == "Roughness":
                    nt.links.remove(l)
            base_link = next((l for l in nt.links if l.to_node == bsdf and l.to_socket.name == "Base Color"), None)
            if base_link:
                src_col = base_link.from_socket
                nt.links.remove(base_link)
                tex_coord = nt.nodes.new("ShaderNodeTexCoord")

                # Multi-scale organic skin tone variation (eliminates flat clay uniformity!)
                noise_mottle = nt.nodes.new("ShaderNodeTexNoise")
                noise_mottle.inputs["Scale"].default_value = 34.0
                noise_mottle.inputs["Detail"].default_value = 8.0
                noise_mottle.inputs["Roughness"].default_value = 0.65
                nt.links.new(tex_coord.outputs["Object"], noise_mottle.inputs["Vector"])

                ramp = nt.nodes.new("ShaderNodeValToRGB")
                ramp.color_ramp.elements[0].position = 0.34
                ramp.color_ramp.elements[0].color = (0.85, 0.71, 0.66, 1.0)
                ramp.color_ramp.elements[1].position = 0.68
                ramp.color_ramp.elements[1].color = (1.02, 0.98, 0.94, 1.0)
                nt.links.new(noise_mottle.outputs["Fac"], ramp.inputs["Fac"])

                mix_mottle = nt.nodes.new("ShaderNodeMix")
                mix_mottle.data_type = "RGBA"
                mix_mottle.blend_type = "MULTIPLY"
                mix_mottle.inputs[0].default_value = 0.36
                nt.links.new(src_col, mix_mottle.inputs[6])
                nt.links.new(ramp.outputs["Color"], mix_mottle.inputs[7])

                # Real Ambient Occlusion node in nostril, eye-socket, lip-corner & neck crevices!
                ao = nt.nodes.new("ShaderNodeAmbientOcclusion")
                ao.samples = 8
                ao.inputs["Distance"].default_value = 0.045
                nt.links.new(mix_mottle.outputs[2], ao.inputs["Color"])

                mix_ao = nt.nodes.new("ShaderNodeMix")
                mix_ao.data_type = "RGBA"
                mix_ao.blend_type = "MULTIPLY"
                mix_ao.inputs[0].default_value = 0.55
                nt.links.new(mix_mottle.outputs[2], mix_ao.inputs[6])
                nt.links.new(ao.outputs["AO"], mix_ao.inputs[7])
                nt.links.new(mix_ao.outputs[2], bsdf.inputs["Base Color"])

                # Fine micro-pore roughness (0.56..0.76 matte human skin!) + delicate pore bump
                noise_pore = nt.nodes.new("ShaderNodeTexNoise")
                noise_pore.inputs["Scale"].default_value = 420.0
                noise_pore.inputs["Detail"].default_value = 6.0
                nt.links.new(tex_coord.outputs["Object"], noise_pore.inputs["Vector"])

                mr = nt.nodes.new("ShaderNodeMapRange")
                mr.inputs["From Min"].default_value = 0.25
                mr.inputs["From Max"].default_value = 0.75
                mr.inputs["To Min"].default_value = 0.56
                mr.inputs["To Max"].default_value = 0.76
                nt.links.new(noise_pore.outputs["Fac"], mr.inputs["Value"])
                nt.links.new(mr.outputs["Result"], bsdf.inputs["Roughness"])

                nrm_link = next((l for l in nt.links if l.to_node == bsdf and l.to_socket.name == "Normal"), None)
                bump = nt.nodes.new("ShaderNodeBump")
                bump.inputs["Strength"].default_value = 0.08
                bump.inputs["Distance"].default_value = 0.0008
                nt.links.new(noise_pore.outputs["Fac"], bump.inputs["Height"])
                if nrm_link:
                    prev_nrm = nrm_link.from_socket
                    nt.links.remove(nrm_link)
                    nt.links.new(prev_nrm, bump.inputs["Normal"])
                nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])

            if "Subsurface Weight" in bsdf.inputs:
                bsdf.inputs["Subsurface Weight"].default_value = 0.22
            if "Subsurface Scale" in bsdf.inputs:
                bsdf.inputs["Subsurface Scale"].default_value = 0.007
            if "Subsurface Radius" in bsdf.inputs:
                bsdf.inputs["Subsurface Radius"].default_value = (1.0, 0.35, 0.18)
            if "Specular IOR Level" in bsdf.inputs:
                bsdf.inputs["Specular IOR Level"].default_value = 0.34
            if "Coat Weight" in bsdf.inputs:
                bsdf.inputs["Coat Weight"].default_value = 0.0

        elif "cornea" in mn:
            if "Transmission Weight" in bsdf.inputs:
                bsdf.inputs["Transmission Weight"].default_value = 1.0
            bsdf.inputs["Roughness"].default_value = 0.015
            bsdf.inputs["IOR"].default_value = 1.376
            bsdf.inputs["Alpha"].default_value = 1.0

        elif "glasses_lens" in mn:
            if "Transmission Weight" in bsdf.inputs:
                bsdf.inputs["Transmission Weight"].default_value = 0.96
            bsdf.inputs["Roughness"].default_value = 0.02
            bsdf.inputs["IOR"].default_value = 1.50
            bsdf.inputs["Alpha"].default_value = 1.0

        elif any(k in mn for k in ("hair", "short01", "short02", "chinesebob", "grump")):
            bsdf.inputs["Roughness"].default_value = 0.56
            if "Specular IOR Level" in bsdf.inputs:
                bsdf.inputs["Specular IOR Level"].default_value = 0.24
            if "Sheen Weight" in bsdf.inputs:
                bsdf.inputs["Sheen Weight"].default_value = 0.32
            if "Sheen Roughness" in bsdf.inputs:
                bsdf.inputs["Sheen Roughness"].default_value = 0.55

        elif any(k in mn for k in ("eyebrow", "eyelash")):
            bsdf.inputs["Roughness"].default_value = 0.65
            if "Specular IOR Level" in bsdf.inputs:
                bsdf.inputs["Specular IOR Level"].default_value = 0.18

        elif any(k in mn for k in ("suit", "casualsuit", "worksuit", "dinner_jacket")):
            bsdf.inputs["Roughness"].default_value = 0.86
            if "Sheen Weight" in bsdf.inputs:
                bsdf.inputs["Sheen Weight"].default_value = 0.42
            if "Sheen Roughness" in bsdf.inputs:
                bsdf.inputs["Sheen Roughness"].default_value = 0.78

    # Tame glaring white clinic lightbox into moody dark frosted feature wall
    for obj in bpy.data.objects:
        if obj.type == "MESH" and "lightbox_glow" in obj.name.lower() and obj.data.materials:
            m = obj.data.materials[0]
            if m and m.node_tree:
                bsdf = m.node_tree.nodes.get("Principled BSDF")
                if bsdf:
                    bsdf.inputs["Base Color"].default_value = (0.04, 0.08, 0.14, 1.0)
                    if "Emission Color" in bsdf.inputs:
                        bsdf.inputs["Emission Color"].default_value = (0.09, 0.17, 0.28, 1.0)
                        bsdf.inputs["Emission Strength"].default_value = 0.55


def build_synthetic_stages():
    """Build native Blender Cycles geometry for the 4 procedural stages (`hospital`, `rental`, `home`, `watch_vortex`)."""
    stages = {}

    # 1. stage_1987_hospital
    hosp = bpy.data.objects.new("stage_1987_hospital", None)
    bpy.context.scene.collection.objects.link(hosp)
    add_box(hosp, "hosp_floor", (0, -0.04, 0), (8, 0.08, 7), make_mat("h_fl", "#7c847c", 0.52))
    add_box(hosp, "hosp_back_top", (0, 2.5, -1.65), (8, 2.2, 0.15), make_mat("h_wt", "#dcdad0", 0.78))
    add_box(hosp, "hosp_back_dado", (0, 0.7, -1.64), (8, 1.4, 0.16), make_mat("h_wd", "#5d7a66", 0.62))
    add_box(hosp, "hosp_left", (-3.6, 1.8, 0), (0.15, 3.6, 7), make_mat("h_lw", "#d6d4ca", 0.78))
    add_box(hosp, "hosp_door", (-1.55, 1.12, -1.55), (1.15, 2.25, 0.08), make_mat("h_dr", "#b8b4a6", 0.65))
    add_box(hosp, "hosp_bench", (1.45, 0.46, -1.25), (1.8, 0.06, 0.42), make_mat("h_bn", "#5a391e", 0.55))
    stages["stage_1987_hospital"] = hosp

    # 2. stage_1987_rental
    rent = bpy.data.objects.new("stage_1987_rental", None)
    bpy.context.scene.collection.objects.link(rent)
    add_box(rent, "rent_floor", (0, -0.04, 0), (6, 0.08, 6), make_mat("r_fl", "#2b1d12", 0.68))
    add_box(rent, "rent_back", (0, 1.7, -1.85), (6, 3.4, 0.15), make_mat("r_wl", "#3d3228", 0.85))
    wood = make_mat("r_wd", "#4a2d18", 0.52)
    add_box(rent, "rent_desk", (0, 0.75, 0.08), (1.25, 0.06, 0.62), wood)
    add_box(rent, "rent_chair", (0, 0.46, -0.48), (0.46, 0.05, 0.44), wood)
    add_box(rent, "rent_win", (-1.15, 1.75, -1.76), (1.05, 1.25, 0.05), make_mat("r_wn", "#38bdf8", 0.25, emission=0.8))
    stages["stage_1987_rental"] = rent

    # 3. stage_1994_home
    home = bpy.data.objects.new("stage_1994_home", None)
    bpy.context.scene.collection.objects.link(home)
    add_box(home, "home_floor", (0, -0.04, 0), (7, 0.08, 6.5), make_mat("hm_fl", "#523420", 0.55))
    add_box(home, "home_back", (0, 1.75, -2.35), (7, 3.5, 0.15), make_mat("hm_wl", "#634c38", 0.78))
    dwood = make_mat("hm_tb", "#5c3018", 0.44)
    add_cyl(home, "home_table", (0, 0.74, -0.35), 0.68, 0.06, dwood, 32)
    add_cyl(home, "home_ped", (0, 0.36, -0.35), 0.13, 0.72, dwood, 20)
    stages["stage_1994_home"] = home

    # 4. stage_watch_vortex
    vort = bpy.data.objects.new("stage_watch_vortex", None)
    bpy.context.scene.collection.objects.link(vort)
    stages["stage_watch_vortex"] = vort

    return stages


def set_hierarchy_visible(root_obj, visible: bool):
    root_obj.hide_render = not visible
    root_obj.hide_viewport = not visible
    for c in root_obj.children_recursive:
        c.hide_render = not visible
        c.hide_viewport = not visible


def aim_pose_bone_world(rig, bone_name: str, child_name: str, target_world: Vector):
    """Exact world-space bone aiming in Blender pose mode (mirrors Cinema3DDirector.tsx!)."""
    bpy.context.view_layer.update()
    pb = rig.pose.bones.get(bone_name)
    cb = rig.pose.bones.get(child_name)
    if not pb or not cb:
        return
    mw = rig.matrix_world
    p0 = mw @ pb.head
    p1 = mw @ cb.head
    cur_dir = (p1 - p0)
    want_dir = (target_world - p0)
    if cur_dir.length < 1e-5 or want_dir.length < 1e-5:
        return
    cur_dir.normalize()
    want_dir.normalize()
    delta_q = cur_dir.rotation_difference(want_dir)
    # Apply world-space delta quaternion to pose bone
    bone_world_mat = mw @ pb.matrix
    new_world_rot = delta_q.to_matrix().to_4x4() @ bone_world_mat.to_3x3().to_4x4()
    new_world_mat = Matrix.Translation(p0) @ new_world_rot
    pb.matrix = mw.inverted() @ new_world_mat
    bpy.context.view_layer.update()


def set_actor_pose_and_morphs(rig, meshes, actor_spec, t_global: float):
    pos_b = gltf_to_blender_pos(actor_spec["pos"])
    is_seated = bool(actor_spec.get("seated") or actor_spec.get("clip") == "sit_talk")
    if is_seated:
        pos_b.z -= 0.44
    rot_y = float(actor_spec.get("rotY", 0.0))
    scale = float(actor_spec.get("scale", 1.0))

    rig.location = pos_b
    rig.rotation_mode = "XYZ"
    rig.rotation_euler = (0.0, 0.0, rot_y)
    rig.scale = (scale, scale, scale)

    # Reset pose to natural idle action frame 1 (preserves Blender-baked 18 deg natural finger curl!)
    idle_act = None
    for act in bpy.data.actions:
        if act.name == "idle" or act.name.startswith("idle."):
            idle_act = act
            break
    if rig.animation_data and idle_act:
        rig.animation_data.action = idle_act
    bpy.context.scene.frame_set(1)
    for pb in rig.pose.bones:
        pb.rotation_mode = "QUATERNION"
    bpy.context.view_layer.update()

    # Forward in Blender Z-up when glTF faces +Z (which is -Y in Blender!)
    fwd = Vector((math.sin(rot_y), -math.cos(rot_y), 0.0)).normalized()
    right_dir = Vector((-math.cos(rot_y), -math.sin(rot_y), 0.0)).normalized()
    left_dir = -right_dir

    # Seated legs IK
    if is_seated:
        for side, sdir in (("Left", left_dir), ("Right", right_dir)):
            up = rig.pose.bones.get(f"mixamorig:{side}UpLeg")
            if up:
                hip_p = rig.matrix_world @ up.head
                knee_t = hip_p + fwd * 0.42 + sdir * 0.04 + Vector((0, 0, -0.03))
                aim_pose_bone_world(rig, f"mixamorig:{side}UpLeg", f"mixamorig:{side}Leg", knee_t)
                ankle_t = knee_t + Vector((0, 0, -0.43)) + fwd * 0.02
                aim_pose_bone_world(rig, f"mixamorig:{side}Leg", f"mixamorig:{side}Foot", ankle_t)

    # Natural world-space arm solver (relaxed hanging or desk/speaking gesture)
    speaking = bool(actor_spec.get("speaking"))
    seed = float(actor_spec.get("blinkSeed", 1.0))
    talk_lift = (0.10 + abs(math.sin(t_global * 2.6 + seed)) * 0.07) if speaking else 0.0

    for side, sdir, inward in (("Left", left_dir, right_dir), ("Right", right_dir, left_dir)):
        arm_b = rig.pose.bones.get(f"mixamorig:{side}Arm")
        if not arm_b:
            continue
        sh = rig.matrix_world @ arm_b.head
        if side == "Right" and actor_spec.get("phoneEarPose"):
            head_b = rig.pose.bones.get("mixamorig:Head")
            if head_b:
                hp = rig.matrix_world @ head_b.head
                elb = hp + right_dir * 0.25 + fwd * 0.16 + Vector((0, 0, -0.22))
                grip = hp + right_dir * 0.11 + fwd * 0.05 + Vector((0, 0, 0.03))
                aim_pose_bone_world(rig, "mixamorig:RightArm", "mixamorig:RightForeArm", elb)
                aim_pose_bone_world(rig, "mixamorig:RightForeArm", "mixamorig:RightHand", grip)
                continue
        if is_seated:
            elb = sh + Vector((0, 0, -0.24)) + sdir * 0.05 + fwd * 0.10
            wr = elb + Vector((0, 0, -0.02 + talk_lift * (0.6 if side == "Right" else 0.3))) + fwd * 0.25 + inward * 0.08
        else:
            elb = sh + Vector((0, 0, -0.27)) + sdir * 0.03 + fwd * (0.06 if speaking else 0.02)
            wr = (
                elb + Vector((0, 0, -0.06 + talk_lift * 0.45)) + fwd * 0.22 + inward * 0.06
                if speaking
                else elb + Vector((0, 0, -0.25)) + fwd * 0.04 + inward * 0.02
            )
        aim_pose_bone_world(rig, f"mixamorig:{side}Arm", f"mixamorig:{side}ForeArm", elb)
        aim_pose_bone_world(rig, f"mixamorig:{side}ForeArm", f"mixamorig:{side}Hand", wr)

    # Head gaze tracking (`lookTarget`)
    look_target = actor_spec.get("lookTarget")
    head_pb = rig.pose.bones.get("mixamorig:Head")
    if look_target and head_pb:
        lt_b = gltf_to_blender_pos(look_target)
        hp = rig.matrix_world @ head_pb.head
        to_t = (lt_b - hp)
        if to_t.length > 0.2:
            to_t.normalize()
            local_fwd = fwd.dot(to_t)
            local_side = left_dir.dot(to_t)
            yaw = max(-0.42, min(0.42, math.atan2(local_side, max(0.22, local_fwd))))
            pitch = max(-0.22, min(0.22, -math.asin(max(-0.8, min(0.8, to_t.z)))))
            head_pb.rotation_mode = "XYZ"
            head_pb.rotation_euler = (pitch * 0.55, 0.0, yaw * 0.55)

    # Drive 8 Anatomical East Asian FACS morphs
    syllable_env = 0.22 + abs(math.sin(t_global * 13.8 + seed * 1.7)) * 0.44 + max(0.0, math.sin(t_global * 6.3 + seed * 0.9)) * 0.24
    cons = 0.14 if math.sin(t_global * 9.4 + seed * 2.1) > 0.76 else 1.0
    mouth_open = min(0.82, syllable_env * cons) if speaking else 0.0
    mouth_oo = min(0.55, max(0.0, math.sin(t_global * 8.1 + seed * 1.35 + 1.1)) * 0.6 * (1.0 - mouth_open * 0.4) * cons) if speaking else 0.0
    mouth_wide = min(0.42, max(0.0, math.sin(t_global * 6.9 + seed * 1.9 + 2.5)) * 0.46 * (1.0 - mouth_oo * 0.6) * cons) if speaking else 0.0
    smile = float(actor_spec.get("smile") if actor_spec.get("smile") is not None else (0.14 if speaking else 0.05))
    blink_cyc = (t_global + seed * 0.73) % 3.8
    blink = math.sin(((blink_cyc - 3.63) / 0.17) * math.pi) if blink_cyc > 3.63 else 0.0
    brow_up = (0.08 + max(0.0, math.sin(t_global * 3.2 + seed * 0.8)) * 0.30) if speaking else 0.04
    brow_down = 0.24 if (smile < 0.06 and actor_spec["id"] in ("akun_2009", "investor_1994")) else 0.0
    squint = min(0.40, smile * 0.50) * (1.0 - blink)

    morph_vals = {
        "mouth_open": mouth_open,
        "mouth_oo": mouth_oo,
        "mouth_wide": mouth_wide,
        "smile": smile,
        "blink": blink,
        "eye_squint": squint,
        "brow_up": brow_up,
        "brow_down": brow_down,
    }
    for m in meshes:
        if m.data and m.data.shape_keys:
            for kname, kval in morph_vals.items():
                kb = m.data.shape_keys.key_blocks.get(kname)
                if kb:
                    kb.value = kval


def main():
    spec_path, assets_dir, out_dir = parse_args()
    os.makedirs(out_dir, exist_ok=True)
    with open(spec_path, "r", encoding="utf-8") as f:
        spec = json.load(f)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = int(spec.get("samples", 24))
    scene.cycles.use_denoising = True
    scene.cycles.denoiser = "OPENIMAGEDENOISE"
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = 0.035
    scene.cycles.max_bounces = 6
    scene.cycles.diffuse_bounces = 2
    scene.cycles.glossy_bounces = 2
    scene.cycles.transmission_bounces = 4
    scene.cycles.transparent_max_bounces = 10
    scene.render.use_persistent_data = True
    scene.render.resolution_x = int(spec.get("width", 1280))
    scene.render.resolution_y = int(spec.get("height", 720))
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "JPEG"
    scene.render.image_settings.quality = 92
    scene.view_settings.view_transform = "AgX"

    # Determine which assets are actually needed for this job (fast load!)
    needed_chars = set()
    needed_stages = set()
    needed_props = set()
    for fr in spec["frames"]:
        st = fr["state"]
        if st.get("stageId"):
            needed_stages.add(st["stageId"])
        for a in st.get("actors", []):
            needed_chars.add(a["id"])
        for p in st.get("props", []):
            needed_props.add(p["id"])

    # 1. Load needed GLB stages + synthetic stages
    stages = build_synthetic_stages()
    for sid in sorted(needed_stages):
        if sid in stages:
            continue
        p = os.path.join(assets_dir, "stages", f"{sid}.glb")
        if not os.path.exists(p):
            continue
        before = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=p)
        added = [o for o in bpy.data.objects if o not in before]
        grp = bpy.data.objects.new(f"root_{sid}", None)
        bpy.context.scene.collection.objects.link(grp)
        for o in added:
            if o.parent is None:
                o.parent = grp
        stages[sid] = grp

    # 2. Load needed GLB props
    props = {}
    for pid in sorted(needed_props):
        p = os.path.join(assets_dir, "props", f"{pid}.glb")
        if not os.path.exists(p):
            continue
        before = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=p)
        added = [o for o in bpy.data.objects if o not in before]
        grp = bpy.data.objects.new(f"root_{pid}", None)
        bpy.context.scene.collection.objects.link(grp)
        for o in added:
            if o.parent is None:
                o.parent = grp
        props[pid] = grp

    # 3. Load needed GLB characters
    actors = {}
    for cid in sorted(needed_chars):
        p = os.path.join(assets_dir, "characters", f"{cid}.glb")
        if not os.path.exists(p):
            continue
        before = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=p)
        added = [o for o in bpy.data.objects if o not in before]
        rig = next((o for o in added if o.type == "ARMATURE"), None)
        meshes = [o for o in added if o.type == "MESH"]
        if rig:
            actors[cid] = (rig, meshes)

    # 4. Upgrade all materials to Cycles Path-Tracing SSS / Glass / Wool / AO shaders!
    upgrade_cycles_materials()

    # 5. Setup Cinema Camera & Rembrandt 3-Point Softbox Area Lights
    cam_data = bpy.data.cameras.new("CinemaCam")
    cam_data.sensor_fit = "VERTICAL"
    cam_data.sensor_height = 24.0
    cam_obj = bpy.data.objects.new("CinemaCam", cam_data)
    bpy.context.scene.collection.objects.link(cam_obj)
    scene.camera = cam_obj

    def make_area(name, size):
        ld = bpy.data.lights.new(name, type="AREA")
        ld.size = size
        lo = bpy.data.objects.new(name, ld)
        bpy.context.scene.collection.objects.link(lo)
        return lo, ld

    key_obj, key_data = make_area("CinemaKeySoftbox", 1.35)
    fill_obj, fill_data = make_area("CinemaFillBounce", 2.4)
    rim_obj, rim_data = make_area("CinemaRimKicker", 0.85)

    world = bpy.data.worlds.new("CinemaWorld")
    scene.world = world
    world.use_nodes = True
    world_bg = world.node_tree.nodes.get("Background")

    # 6. Render loop
    total = len(spec["frames"])
    t_start = time.time()
    for idx, item in enumerate(spec["frames"]):
        out_file = os.path.join(out_dir, item["filename"])
        if spec.get("skipExisting") and os.path.exists(out_file) and os.path.getsize(out_file) > 4096:
            continue

        st = item["state"]
        t_global = float(st.get("tGlobal", 0.0))

        # Toggle stage
        active_stage = st.get("stageId")
        for sid, sroot in stages.items():
            set_hierarchy_visible(sroot, sid == active_stage)

        # Toggle & place props
        for proot in props.values():
            set_hierarchy_visible(proot, False)
        for pr in st.get("props", []):
            proot = props.get(pr["id"])
            if not proot:
                continue
            set_hierarchy_visible(proot, True)
            proot.location = gltf_to_blender_pos(pr["pos"])
            rot = pr.get("rot") or [0, 0, 0]
            proot.rotation_euler = (rot[0], -rot[2], rot[1])
            sc = float(pr.get("scale", 1.0))
            proot.scale = (sc, sc, sc)

        # Toggle & pose actors
        for rig, _ in actors.values():
            set_hierarchy_visible(rig, False)
        for a in st.get("actors", []):
            entry = actors.get(a["id"])
            if not entry:
                continue
            rig, meshes = entry
            set_hierarchy_visible(rig, True)
            set_actor_pose_and_morphs(rig, meshes, a, t_global)

        # Camera + Physical Optical DOF
        cam_pos = gltf_to_blender_pos(st["camPos"])
        cam_tgt = gltf_to_blender_pos(st["camTarget"])
        fov_deg = float(st.get("fov", 34.0))
        cam_data.lens = 24.0 / (2.0 * math.tan(math.radians(fov_deg) * 0.5))
        cam_obj.location = cam_pos
        cam_obj.rotation_euler = (cam_tgt - cam_pos).to_track_quat("-Z", "Y").to_euler()
        dist = (cam_tgt - cam_pos).length
        cam_data.dof.use_dof = True
        cam_data.dof.focus_distance = float(st.get("focusDistance") or dist)
        dof_str = float(st.get("dofStrength", 0.65))
        cam_data.dof.aperture_fstop = max(1.8, min(5.6, 4.2 - dof_str * 1.9))

        # Rembrandt Cinema Softbox Lighting synced to Era
        lg = st.get("lighting", {})
        grade = lg.get("grade", "1987_kodak")
        key_pos = gltf_to_blender_pos(lg.get("keyPos", [2.5, 4.5, 3.5]))
        key_obj.location = key_pos
        key_obj.rotation_euler = (cam_tgt - key_pos).to_track_quat("-Z", "Y").to_euler()
        key_data.color = hex_to_linear_rgb(lg.get("keyHex", "#fff1d6"))
        key_data.energy = 110.0 if grade in ("2009_cold", "2026_cyber") else 185.0

        fill_pos = cam_tgt + Vector((-2.2, -1.6, 1.4))
        fill_obj.location = fill_pos
        fill_obj.rotation_euler = (cam_tgt - fill_pos).to_track_quat("-Z", "Y").to_euler()
        fill_data.color = hex_to_linear_rgb(lg.get("hemiSkyHex", "#b8d4e3"))
        fill_data.energy = 14.0 if grade in ("2009_cold", "2026_cyber") else 32.0

        rim_pos = cam_tgt + Vector((-1.4, 1.8, 1.6))
        rim_obj.location = rim_pos
        rim_obj.rotation_euler = (cam_tgt - rim_pos).to_track_quat("-Z", "Y").to_euler()
        rim_data.color = hex_to_linear_rgb(lg.get("rimHex", "#38bdf8"))
        rim_data.energy = 85.0

        if world_bg:
            wrgb = hex_to_linear_rgb(lg.get("skyHex", "#0b1524"))
            world_bg.inputs["Color"].default_value = (*wrgb, 1.0)
            world_bg.inputs["Strength"].default_value = 0.25 if grade in ("2009_cold", "2026_cyber") else 0.55

        bpy.context.view_layer.update()
        scene.render.filepath = out_file
        t0 = time.time()
        bpy.ops.render.render(write_still=True)
        print(f"[CYCLES] ({idx + 1}/{total}) {item['filename']} rendered in {time.time() - t0:.2f}s", flush=True)

    print(f"[CYCLES] All {total} frames complete in {time.time() - t_start:.1f}s -> {out_dir}")


if __name__ == "__main__":
    main()
