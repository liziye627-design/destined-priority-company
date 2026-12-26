import {
  copyFileSync,
  cpSync,
  mkdirSync,
  writeFileSync,
  readFileSync,
  statSync,
  mkdtempSync,
  rmSync,
} from 'node:fs'
import { execFileSync, spawnSync } from 'node:child_process'
import { join, resolve } from 'node:path'
import { tmpdir } from 'node:os'
import assert from 'node:assert/strict'

const name = '晚风镇·江岸模型'
const where = mkdtempSync(join(tmpdir(), 'riverside-models-'))
const dir = join(where, name)
const target = resolve('dist', name + '.zip')
const { BLENDER_PATH, BPY_PYTHON } = process.env
const blend = '晚风镇·江岸.blend'
try {
  for (const sub of ['模型', '源码/src', '源码/tools/quay']) mkdirSync(join(dir, sub), { recursive: true })
  const copy = (src, dest = src) => copyFileSync(src, join(dir, dest))
  const index = JSON.parse(readFileSync('art/quay/index.json', 'utf8'))
  for (const item of index) {
    const filename = item.key + '.glb'
    assert.equal(statSync('art/quay/' + filename).size, item.bytes, 'Run npm run models for ' + filename)
    copy('art/quay/' + filename, '模型/' + filename)
  }
  for (const file of ['index.json', 'cameras.json']) copy('art/quay/' + file, '模型/' + file)
  copy('dist/江岸模型馆.html', '江岸模型馆.html')
  cpSync('docs/preview/江岸建模', join(dir, '预览'), { recursive: true })
  // Use a freshly verified native file when the optional Blender tool is present.
  // A build without Blender still contains the complete GLB set and generator.
  if (BPY_PYTHON || BLENDER_PATH) {
    if (BPY_PYTHON) execFileSync(BPY_PYTHON, ['tools/quay/blender.py'], { stdio: 'inherit' })
    else
      execFileSync(
        BLENDER_PATH,
        ['--background', '--factory-startup', '--python-exit-code', '1', '--python', 'tools/quay/blender.py'],
        { stdio: 'inherit' },
      )
    copy('dist/' + blend, blend)
  }
  // This source subset can rebuild the viewer and all the assets on its own.
  cpSync('src/quay', join(dir, '源码/src/quay'), { recursive: true })
  copy('src/craft.js', '源码/src/craft.js')
  copy('package-lock.json', '源码/package-lock.json')
  copy('node_modules/three/LICENSE', '源码/Three-LICENSE.txt')
  for (const file of [
    'blender.py',
    'browser.mjs',
    'build.mjs',
    'export.mjs',
    'export-stage.js',
    'gallery-test.mjs',
    'preview.mjs',
    'tour.mjs',
  ]) {
    copy('tools/quay/' + file, '源码/tools/quay/' + file)
  }
  const pkg = JSON.parse(readFileSync('package.json', 'utf8'))
  pkg.scripts = {
    build: pkg.scripts.gallery,
    models: pkg.scripts.models,
    test: 'node tools/quay/gallery-test.mjs',
    preview: pkg.scripts['preview:models'],
    tour: pkg.scripts['tour:models'],
  }
  writeFileSync(join(dir, '源码/package.json'), JSON.stringify(pkg, null, 2) + '\n')
  writeFileSync(
    join(dir, '从这里开始.txt'),
    `晚风镇 · 江岸模型馆
2000 年 7 月 16 日，临江渡口

解压后用支持 WebGL 2 的 Chrome 打开「江岸模型馆.html」。这一个文件可以离线使用。
拖动旋转，滚轮缩放，右键拖动平移。点店面进去，点江岸出来。0 回正，H 隐藏界面。
点左下角的镜头名，选「西楼单体」就能绕到沿江路 15 号的背面。上方能切换白模和网格。
数字 1 至 5 换场景，左右方向键换机位。空格敲钟、盛面、拂花、冲印或缝布花。
相机图标保存当前视角的 PNG。下载按钮导出当前场景或单体的原色 GLB。

${
  BPY_PYTHON || BLENDER_PATH
    ? `用 Blender 4.5 打开「${blend}」。右上角的场景菜单可以切换老街和四间独立店铺。
22 个相机和贴图都在工程里。F12 渲染，时间轴播放 4 秒循环。工程内另附文本「先读我」。
选中大纲视图中用中文标注的父级空物体，可以连同小零件一起移动。\n`
    : ''
}
模型文件夹中有 ${index.length} 个 GLB，单位为米，Y 轴向上，贴图已内嵌。
外景同时导入 quay、river、sky 并保留坐标。quay 已有两栋楼和公交，river 已有轮渡。
室内各有自己的原点，每次单独导入一间。单体可直接拿去另行布置。
${index.map((item) => '    ' + item.key + '.glb    ' + item.title + (item.tracks ? '    ·  有循环动作' : '')).join('\n')}

夜色与局部灯光烘入了顶点颜色。请用支持顶点色和 KHR_materials_unlit 的查看器。
蒸汽、雨丝和交互由实时程序负责。预览文件夹内有街景、建筑、四间店和道具的实时渲染图。

需要改源模型时进入「源码」。安装 Node.js 22+ 后在该目录运行 npm ci，再运行 npm run build。
npm run models 导出模型，npm test 检查查看器，npm run preview 截取预览图。
这些开发操作需 Chrome，浏览器路径可用 CHROME_PATH 指定。npm run tour 另需 FFmpeg。
在导出模型后运行 blender --background --factory-startup --python-exit-code 1 --python tools/quay/blender.py 生成 Blender 工程。
`,
  )
  const python = process.platform === 'win32' ? 'python' : 'python3'
  if (spawnSync(python, ['--version']).status === 0) {
    execFileSync(python, ['-m', 'zipfile', '-c', 'bundle.zip', name], { cwd: where })
    execFileSync(python, ['-m', 'zipfile', '-t', 'bundle.zip'], { cwd: where })
  } else execFileSync('zip', ['-q', '-r', 'bundle.zip', name], { cwd: where })
  copyFileSync(join(where, 'bundle.zip'), target)
  console.log(
    target,
    (statSync(target).size / 1048576).toFixed(2) + ' MiB',
    BPY_PYTHON || BLENDER_PATH ? 'with Blender' : 'GLB and viewer',
  )
} finally {
  rmSync(where, { force: true, recursive: true })
}
