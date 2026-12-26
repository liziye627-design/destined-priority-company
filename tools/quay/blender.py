"""Build the editable riverside .blend with Blender 4.5; no UI or external assets needed.

Run in an isolated process from the project root after `npm run models`:
python tools/quay/blender.py      (with the bpy package)
blender --background --factory-startup --python tools/quay/blender.py
"""

import json
import sys
from math import cos, radians, sin, tan
from pathlib import Path

import bpy
from mathutils import Vector

ROOT = Path(__file__).resolve().parents[2]
INPUT = ROOT / "art" / "quay"
OUTPUT = ROOT / "dist" / "晚风镇·江岸.blend"
QA = ROOT / "qa-captures" / "model" / "blender"
SETS = ("quay", "noodles", "florist", "post", "tailor")
LENSES = json.loads((INPUT / "cameras.json").read_text(encoding="utf-8"))
ASSETS = {m["key"]: m for m in json.loads((INPUT / "index.json").read_text(encoding="utf-8"))}
ASPECT = 16 / 9
# Preserve the original part identifiers for matching a mesh to its JS source.
TITLES = {
    "West_block": "15 号 · 西楼",
    "East_block": "17 号 · 东楼",
    "Riverfront": "江岸街道",
    "River": "江面与对岸",
    "Dusk": "天空",
    "Clothesline": "晾衣绳",
    "Rooftop_garden": "屋顶花园",
    "Tiled_roof": "瓦顶",
    "Gallery_balcony": "阳台",
    "Lemonade_dispenser": "汽水机",
    "Noodles_storefront": "面馆门面",
    "Flowers_storefront": "花铺门面",
    "Photo_storefront": "照相馆门面",
    "Tailor_storefront": "裁缝铺门面",
    "Photo_marquee": "照相灯牌",
    "Quay_stones": "人行道",
    "Coast_road": "车道",
    "Ferry_landing": "临江渡口",
    "Bronze_bell": "渡钟",
    "Route_7": "7 路公交",
    "Xin_an_ferry": "新安渡轮",
    "Far_bank": "对岸",
    "Cable_bridge": "大桥",
    "Water": "江水",
    "Flying_pigeon": "自行车",
    "Bus_stop": "公交站",
    "Service_counter": "柜台",
    "Open_river_window": "江窗",
    "Rear_wall": "后墙",
    "Side_wall": "侧墙",
    "Tear_off_calendar": "挂历",
    "Sea_breeze_fan": "台扇",
    "Fan_blades": "扇叶",
    "Pendulum_clock": "挂钟",
    "Stock_pot": "汤锅",
    "Bamboo_steamers": "蒸笼",
    "Cold_cabinet": "汽水柜",
    "Scallion_noodles": "葱油面",
    "Cook_line": "灶台",
    "Transistor_radio": "收音机",
    "Rotary_telephone": "转盘电话",
    "Bakelite_receiver": "听筒",
    "Camellia_bouquet": "山茶花",
    "Drying_line": "晾相绳",
    "Developed_print": "相纸",
    "Studio_camera": "木制相机",
    "Portrait_corner": "合影区",
    "Treadle_machine": "脚踏缝纫机",
    "Treadle": "踏板",
    "Needle": "机针",
    "Growth_marks": "身高刻度",
    "Fitting_room": "试衣间",
    "Dress_form": "人台",
    "Fabric_stand": "布架",
    "Work_table": "木桌",
    "Display_shelves": "货架",
    "Chair": "木椅",
    "Footstool": "圆凳",
}


def make_collection(parent, title, color="NONE"):
    out = bpy.data.collections.new(title)
    parent.children.link(out)
    out.color_tag = color
    return out


def load_model(scene, key, target):
    window = bpy.context.window
    window.scene = scene
    before = set(bpy.data.objects)
    result = bpy.ops.import_scene.gltf(
        filepath=str(INPUT / (key + ".glb")), import_pack_images=True, merge_vertices=False, loglevel=40
    )
    assert "FINISHED" in result
    items = set(bpy.data.objects) - before
    for obj in items:
        for old in list(obj.users_collection):
            old.objects.unlink(obj)
        target.objects.link(obj)
        if obj.type == "EMPTY":
            obj.empty_display_type = "PLAIN_AXES"
            obj.empty_display_size = 0.11
            token = obj.name.split(".")[0]
            obj["source_part"] = token
            if token in TITLES:
                obj.name = TITLES[token] + " · " + token
        obj.select_set(False)
    roots = [o for o in items if not o.parent]
    assert len(roots) == 1, (key, [o.name for o in roots])
    root = roots[0]
    root["source_glb"] = key + ".glb"
    triangles = sum(len(o.data.polygons) for o in items if o.type == "MESH")
    assert ASSETS[key]["triangles"] == triangles, (key, triangles)
    print("Imported", key, len(items), "objects", triangles, "triangles", flush=True)
    return root


def child_parts(parent, destinations):
    for child in parent.children:
        token = child.get("source_part")
        if token not in destinations:
            continue
        group = destinations[token]
        for obj in [child, *child.children_recursive]:
            for old in list(obj.users_collection):
                old.objects.unlink(obj)
            group.objects.link(obj)


def add_views(scene, key, cameras):
    for i, (label, lens, *isolated) in enumerate(LENSES[key]):
        if isolated:
            # Single-asset turntables are in the web viewer. A full-scene
            # camera here would catch the neighbours in the same frame.
            continue
        span, y, pitch, z, x, fov, yaw = lens
        pitch = radians(pitch)
        distance = span * 0.5 / ASPECT / tan(radians(fov) / 2)
        target = Vector((x, -z, y))
        position = target + distance * Vector((cos(pitch) * sin(yaw), -cos(pitch) * cos(yaw), sin(pitch)))
        opt = bpy.data.cameras.new(label)
        opt.sensor_fit = "VERTICAL"
        opt.sensor_height = 24
        opt.lens = 12 / tan(radians(fov) / 2)
        opt.clip_start, opt.clip_end = 0.055, 320
        opt.display_size = 0.34
        opt.passepartout_alpha = 0.985
        camera = bpy.data.objects.new(f"{i + 1:02} · {label}", opt)
        cameras.objects.link(camera)
        camera.location = position
        camera.rotation_euler = (target - position).to_track_quat("-Z", "Y").to_euler()
        if not i:
            scene.camera = camera


def configure(scene, key, number):
    scene.name = f"{number:02} · {ASSETS[key]['title']}"
    scene["model_key"] = key
    scene.unit_settings.system = "METRIC"
    scene.render.fps = 24
    scene.frame_start, scene.frame_end = 1, 96
    scene.render.resolution_x, scene.render.resolution_y = 1920, 1080
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.filepath = "//渲染/" + key + "/"
    scene.render.engine = "CYCLES"
    scene.cycles.samples = 20
    scene.cycles.max_bounces = 1
    scene.cycles.use_denoising = False
    scene.view_settings.view_transform = "Standard"
    scene.view_settings.look = "None"
    scene.view_settings.exposure = 0
    scene.view_settings.gamma = 1
    scene.world = bpy.data.worlds.new("江岸 · 暮蓝")
    scene.world.color = (0.0086, 0.022, 0.037)
    # The browser glow comes from transparent sprites. Give the native camera
    # a separate, editable effect, so there are no view-facing quads in Blender.
    scene.use_nodes = True
    pipeline = scene.node_tree
    pipeline.nodes.clear()
    layers = pipeline.nodes.new("CompositorNodeRLayers")
    layers.scene = scene
    layers.location = (-380, 100)
    glow = pipeline.nodes.new("CompositorNodeGlare")
    glow.label = "灯火 · 柔光"
    glow.glare_type = "FOG_GLOW"
    glow.quality = "HIGH"
    glow.inputs["Threshold"].default_value = 0.495 if key == "quay" else 0.62
    glow.inputs["Size"].default_value = 0.58
    glow.inputs["Strength"].default_value = 0.51 if key == "quay" else 0.27
    output = pipeline.nodes.new("CompositorNodeComposite")
    output.location = (360, 80)
    pipeline.links.new(layers.outputs["Image"], glow.inputs["Image"])
    pipeline.links.new(glow.outputs["Image"], output.inputs["Image"])
    bpy.context.window.scene = scene
    add_views(scene, key, make_collection(scene.collection, "镜头 · " + ASSETS[key]["title"], "COLOR_02"))


def dress_material(material):
    """Preserve vertex light and multiply in a short, geometry-aware AO pass."""
    tree = material.node_tree
    for node in tree.nodes:
        if node.type == "TEX_IMAGE" and node.image:
            node.image.name = material.name
    if material.name.startswith(("Dusk sky", "City_", "windows", "letterpress", "Blue hour")):
        return
    emission = next((n for n in tree.nodes if n.type == "EMISSION"), None)
    if not emission or not emission.inputs["Color"].is_linked:
        return
    color = emission.inputs["Color"].links[0].from_socket
    for node in tree.nodes:
        if node.type in {"MIX", "VERTEX_COLOR", "TEX_IMAGE"}:
            node.location.x -= 380
    ao = tree.nodes.new("ShaderNodeAmbientOcclusion")
    ao.label = "环境遮蔽 · 米"
    ao.location = (-584, -46)
    ao.samples = 5
    ao.inputs["Distance"].default_value = 0.444
    mix = tree.nodes.new("ShaderNodeMixRGB")
    mix.label = "接触阴影"
    mix.blend_type = "MULTIPLY"
    mix.inputs[0].default_value = 0.524
    mix.location = (-279, 84)
    tree.links.new(color, mix.inputs[1])
    tree.links.new(ao.outputs["Color"], mix.inputs[2])
    tree.links.new(mix.outputs["Color"], emission.inputs["Color"])


def make_file():
    # Only run this script under the standalone Python module or background Blender.
    if not bpy.app.background:
        raise RuntimeError("Use blender --background or Python with bpy")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version = 0
    street = bpy.context.scene
    configure(street, "quay", 1)
    buildings = make_collection(street.collection, "01 · 老街", "COLOR_03")
    block = load_model(street, "quay", buildings)
    child_parts(
        block,
        {
            "West_block": make_collection(buildings, "沿江路 15 号 · 面馆与花铺", "COLOR_02"),
            "East_block": make_collection(buildings, "沿江路 17 号 · 照相馆与裁缝铺", "COLOR_01"),
            "Riverfront": make_collection(buildings, "路面 · 树木 · 交通 · 渡口", "COLOR_04"),
        },
    )
    vistas = make_collection(street.collection, "02 · 共用江景", "COLOR_05")
    river = make_collection(vistas, "江水 · 桥 · 轮渡", "COLOR_05")
    sky = make_collection(vistas, "天空 · 月亮", "COLOR_06")
    load_model(street, "river", river)
    load_model(street, "sky", sky)
    sky.hide_select = True
    for i, key in enumerate(SETS[1:], 2):
        scene = bpy.data.scenes.new(key)
        configure(scene, key, i)
        room = make_collection(scene.collection, "室内 · " + ASSETS[key]["title"], "COLOR_03")
        load_model(scene, key, room)
        # Instances share the same bridge, ferry, water and sky, but keep each
        # room movable, independently editable, and separate from both blocks.
        layer = make_collection(scene.collection, "窗外 · " + ASSETS[key]["title"], "COLOR_05")
        outside = bpy.data.objects.new("窗外 · 共用江景", None)
        outside.instance_type = "COLLECTION"
        outside.instance_collection = vistas
        outside.scale = (0.682,) * 3
        outside.location = (0, -0.074, -1.262)
        outside.empty_display_size = 0.3
        outside.hide_select = True
        layer.objects.link(outside)
    # The glTF importer embeds images, but gives them generic labels by default.
    for material in bpy.data.materials:
        if not material.use_nodes:
            continue
        dress_material(material)
    for obj in bpy.data.objects:
        if obj.type == "MESH":
            obj.data.name = obj.name
        if obj.animation_data and obj.animation_data.action:
            obj["loop"] = "Summer_evening · 4 s"
    for scene in bpy.data.scenes:
        bpy.context.window.scene = scene
        scene.frame_set(1)
        bpy.context.view_layer.objects.active = None
        bpy.context.view_layer.update()
    bpy.context.window.scene = street
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type != "VIEW_3D":
                continue
            view = area.spaces.active
            view.camera = street.camera
            view.clip_end = 400
            view.overlay.show_overlays = False
            view.region_3d.view_perspective = "CAMERA"
            view.region_3d.view_camera_zoom = 15
            view.region_3d.view_distance = 22
            view.region_3d.view_location = (0.0, 0.0, 3.75)
            view.region_3d.view_rotation = street.camera.rotation_euler.to_quaternion()
            # Vertex paint gives an immediate, light-weight preview even before
            # the shader compiler has finished. F12 uses the packed textures.
            view.shading.light = "FLAT"
            view.shading.color_type = "VERTEX"
            view.shading.type = "MATERIAL"
    note = bpy.data.texts.new("先读我 · 江岸模型")
    note.write("""晚风镇 · 沿江路    2000 年 7 月 16 日

在窗口右上角的场景菜单切换临江老街与四间店。用 F12 渲染当前相机。
在大纲视图展开「镜头」，选中相机，按 Ctrl ＋ 数字键盘 0 切换。
按数字键盘 0 退出相机，用视图右上角的叠加层图标显示辅助线。
每组空物体为一个零件的原点。选中父级空物体后可以带着小零件整体移动。
西楼、东楼和街道分别在老街集合下。江景由室内场景共用，可关闭「窗外」集合。
4 秒循环为第 1 至 96 帧。可播放查看晾衣、渡钟、听筒、风扇和脚踏缝纫机等动作。

单位为米。颜色和局部灯光保存在 Color 顶点颜色与内嵌贴图里，使用自发光材质。
材质节点可调接触阴影，合成器可调灯火柔光。网页中的蒸汽、风雨和交互效果由游戏绘制。
""")
    bpy.ops.file.pack_all()
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=str(OUTPUT), compress=True)
    print("SAVED", OUTPUT, OUTPUT.stat().st_size, flush=True)


def verify(path, render):
    bpy.ops.wm.open_mainfile(filepath=str(path))
    scenes = {scene["model_key"]: scene for scene in bpy.data.scenes}
    assert set(scenes) == set(SETS)
    assert bpy.context.scene == scenes["quay"]
    images = [image for image in bpy.data.images if image.type == "IMAGE" and image.source == "FILE"]
    assert images and all(image.packed_file for image in images)
    assert all(m.color_attributes.get("Color") for m in bpy.data.meshes)
    print(
        "REOPENED",
        len(scenes),
        "sets",
        len(images),
        "packed images",
        len(bpy.data.meshes),
        "meshes",
        flush=True,
    )
    QA.mkdir(parents=True, exist_ok=True)
    report = []
    for key in SETS:
        scene = scenes[key]
        bpy.context.window.scene = scene
        assert scene.camera.type == "CAMERA"
        cameras = [o for o in scene.objects if o.type == "CAMERA"]
        assert len(cameras) == len([c for c in LENSES[key] if len(c) == 2])
        bpy.context.view_layer.update()
        graph = bpy.context.evaluated_depsgraph_get()
        scene.frame_set(1)
        bpy.context.view_layer.update()
        taking = [o for o in scene.objects if o.animation_data and o.animation_data.action]
        poses = {o: o.evaluated_get(graph).matrix_basis.copy() for o in taking}
        scene.frame_set(9)
        bpy.context.view_layer.update()
        changed = [o.name for o in taking if o.evaluated_get(graph).matrix_basis != poses[o]]
        assert changed and len(changed) == len(taking), (key, changed, [o.name for o in taking])
        print("CHECK", key, len(cameras), "cameras", len(changed), "animated parts", flush=True)
        report.append(
            {"scene": scene.name, "objects": len(scene.objects), "cameras": len(cameras), "motion": changed}
        )
    for key in SETS if render else ():
        scene = scenes[key]
        bpy.context.window.scene = scene
        bpy.context.view_layer.update()
        scene.frame_set(27)
        scene.render.threads_mode = "FIXED"
        scene.render.threads = 4
        scene.render.resolution_percentage = 50
        scene.cycles.samples = 4
        scene.render.filepath = str(QA / (key + ".png"))
        result = bpy.ops.render.render(scene=scene.name, write_still=True)
        assert "FINISHED" in result and Path(scene.render.filepath).stat().st_size > 25000, key
    (QA / "validation.json").write_text(
        json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    print("PASS Blender scene, material, camera and motion checks", flush=True)


if __name__ == "__main__":
    if not bpy.app.background:
        raise RuntimeError("Please run in a dedicated background process")
    if "--check" in sys.argv:
        filepath = Path(sys.argv[sys.argv.index("--check") + 1]).resolve()
    else:
        make_file()
        filepath = OUTPUT
    verify(filepath, "--render-shots" in sys.argv)
