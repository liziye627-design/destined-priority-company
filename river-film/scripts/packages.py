"""Assemble a portable edit and an optional judge copy without changing the old ZIP."""
from argparse import ArgumentParser
from copy import copy
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED, ZIP_STORED

project = Path(__file__).resolve().parents[1]
repo = project.parent
dist = repo / 'dist'
release = dist / '有空再拍·实机影片'
shared = project / 'out' / 'share'
original = dist / '【命中注定有限公司·晚风镇】-命中注定有限公司.zip'
full = '命中注定有限公司·晚风镇-核心玩法实机演示'
trailer = '有空再拍-36秒实机宣传片'


def include(z, path, arcname):
    method = ZIP_STORED if path.suffix in ('.mp4', '.jpg', '.webp', '.flac') else ZIP_DEFLATED
    z.write(path, str(arcname), compress_type=method)


def save_copy(target, assemble):
    target.parent.mkdir(exist_ok=True, parents=True)
    tmp = target.with_suffix('.part')
    with ZipFile(tmp, 'w', ZIP_DEFLATED, compresslevel=4) as z:
        assemble(z)
    with ZipFile(tmp) as check:
        if len(check.namelist()) != len(set(check.namelist())) or check.testzip() is not None:
            raise IOError('Invalid ZIP')
        print(len(check.namelist()), 'files, CRC passed')
    tmp.replace(target)
    print(target.relative_to(repo), target.stat().st_size, 'bytes')


def competition(z):
    with ZipFile(original) as old:
        prefix = original.stem + '/'
        guide = prefix + '0-评委试玩与材料导航.txt'
        directory = prefix + '2-演示视频/'
        master = directory + full + '.mp4'
        # Protect old packages from being mixed with a different gameplay version.
        if old.read(prefix + '1-可运行Demo/index.html') != (dist / 'index.html').read_bytes():
            raise ValueError('Contest game does not match this recording build.')
        text = old.read(guide).decode('utf-8-sig')
        text = text.replace('1-可运行Demo/\n', '1-可运行Demo/\n  • 从影片开头试玩可直接打开 有空再拍.html。已有进度可以在愿望阁按 N。\n', 1)
        start = text.index('2-演示视频/\n')
        end = text.index('3-项目说明文档/\n', start)
        text = text[:start] + f'''2-演示视频/
  • 解压整个文件夹，用桌面 Chrome 打开 放映室.html。也可以直接播放 MP4。
  • {full}.mp4（2 分 59 秒，1080p）
    先看两位实习生怎么替林夏和陈屿留住一张合照，再看谁来替他们按快门。
    主线含结局。约 45 秒处红帽操作云雨工坊，蓝帽打开强力风扇，吹飞陈屿的蓝伞。
    2 分 24 秒起为居民 Agent 本机实录。看陈屿读纸条、林夏接话，再读这次委托的附言。
  • {trailer}.mp4（36 秒，1080p，保留结局悬念）
  • 放映室按 1 或 2 重放风扇操作，比较一次成功和提前松手重试。下方可展开对话与截图。
  • 双击离线页面可体验预写对白和完整任务。本机即兴接话需支持的 Mac 与本机对白服务。
  • 主线由模拟键鼠操作录制，穿插游戏原片和道具特写。画面带字幕，另附 SRT。
  • 入职先导片-45秒独立版.mp4 为原版入职短片。

''' + text[end:]
        old.getinfo(master)
        for item in old.infolist():
            if item.filename == master:
                include(z, shared / '01-有空再拍-完整Demo.mp4', master)
            else:
                data = text.encode('utf-8') if item.filename == guide else old.read(item)
                z.writestr(copy(item), data)
        include(z, shared / '02-有空再拍-宣传片.mp4', directory + trailer + '.mp4')
        include(z, shared / '放映室.html', directory + '放映室.html')
        for name in ['主线封面.jpg', '宣传片封面.jpg', '实机分镜预览.jpg',
                     '风扇回放/阁楼和纸幕.jpg', '风扇回放/一次成功.mp4', '风扇回放/过早松手.mp4',
                     '照相馆/陈屿的回答.jpg', '照相馆/林夏的回应.jpg', '照相馆/来自林夏的信.jpg']:
            include(z, release / name, directory + name)
        for src, title in [('01-有空再拍-完整Demo', full), ('02-有空再拍-宣传片', trailer)]:
            include(z, release / '字幕' / (src + '.srt'), directory + '字幕/' + title + '.srt')


def sources(z):
    # Include every prepared media file, including the workshop traces and the on-device transcript.
    base = '有空再拍-Remotion工程/'
    def add(path):
        include(z, path, base + path.relative_to(repo).as_posix())
    for name in ['package-lock.json', 'package.json', 'README.md', 'remotion.config.ts',
                 'eslint.config.mjs', '.gitignore', 'tsconfig.json', '.prettierrc']:
        add(project / name)
    for name in ['src', 'scripts', 'screening', 'sound', 'public']:
        for path in sorted((project / name).rglob('*')):
            if path.is_file() and path.suffix in {'.mjs', '.ts', '.tsx', '.py', '.html',
                '.flac', '.mp4', '.wav', '.webp', '.jpg', '.json', '.css'}:
                add(path)
    for name in ['index.html', '有空再拍.html']:
        add(dist / name)
    for name in ['record-river-film.mjs', 'record-river-agent.mjs', 'record-river-props.mjs', 'test-river-screening.mjs',
                 'quay/browser.mjs']:
        add(repo / 'tools' / name)
    if (project / 'out/delivery.json').is_file():
        include(z, project / 'out/delivery.json', base + '本次导出检查.json')
    z.writestr(base + '先读我.txt',
               '打开 river-film/README.md 查看分镜、音画来源和剪辑说明。\n'
               '在 river-film 目录运行 npm ci 和 npm run dev，选择 FullDemo。实录已附在 public 目录。\n'
               '要直接试玩，双击 dist/有空再拍.html。tools 目录的重录脚本供完整游戏仓库使用。\n')


if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('part', choices=['contest', 'sources', 'all'])
    opt = parser.parse_args()
    if opt.part in ['contest', 'all']:
        save_copy(release / '参赛材料-主线新版' / original.name, competition)
    if opt.part in ['sources', 'all']:
        save_copy(release / '有空再拍-Remotion工程.zip', sources)
