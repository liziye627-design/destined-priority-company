"""Build an offline stage from an edited copy of the creator PPTX.

Only the first slide's embedded movie and the visible nine slides are used.
The presenter text is extracted from the Notes section of each notes slide.
"""
from argparse import ArgumentParser
from base64 import b64encode
from json import dumps, loads
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from xml.etree import ElementTree as ET
from zipfile import ZipFile

ASSETS = Path(__file__).resolve().parents[1] / "screening"
P = "{http://schemas.openxmlformats.org/presentationml/2006/main}"
A = "{http://schemas.openxmlformats.org/drawingml/2006/main}"


def paragraphs(shape):
    return ["".join(t.itertext()).strip() for t in shape.iter(A + "t") if t.text]


def page_meta(z, index, jpg):
    slide = ET.fromstring(z.read(f"ppt/slides/slide{index}.xml"))
    title = next(s for s in slide.iter(P + "sp") if any(
        ph.get("type") in ("title", "ctrTitle") for ph in s.iter(P + "ph")
    ))
    body = ET.fromstring(z.read(f"ppt/notesSlides/notesSlide{index}.xml"))
    notes = []
    for para in body.iter(A + "p"):
        line = "".join(paragraphs(para)).strip()
        if line == "Notes":
            notes.clear()
        elif line == "Sources":
            break
        elif line:
            notes.append(line)
    if not notes:
        raise ValueError(f"Page {index} is missing its speaker notes")
    return {
        "title": "".join(paragraphs(title)), "cues": notes,
        "image": "data:image/jpeg;base64," + b64encode(jpg.read_bytes()).decode(),
    }


def json_data(value):
    return dumps(value, ensure_ascii=False, separators=(",", ":")).replace("<", r"\u003c")


def build(deck, target):
    mac_office = Path("/Applications/LibreOffice.app/Contents/MacOS/soffice")
    office = str(mac_office) if mac_office.is_file() else which("soffice")
    if not office:
        raise RuntimeError("没有找到可用的 LibreOffice。")
    chapters = loads((ASSETS / "creator-chapters.json").read_text(encoding="utf-8"))
    markup = (ASSETS / "creator.html").read_text(encoding="utf-8")
    target.parent.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(dir=target.parent, prefix=".screening-") as work, ZipFile(deck) as z:
        work = Path(work).resolve()
        movies = [f for f in z.namelist() if f.startswith("ppt/media/") and f.lower().endswith(".mp4")]
        if len(movies) != 1:
            raise ValueError("Use the nine-slide roadshow deck with its embedded Demo.")
        count = len(ET.fromstring(z.read("ppt/presentation.xml")).find(P + "sldIdLst"))
        if count != 9:
            raise ValueError("Update the presentation timings for a new slide count.")
        run([office, "-env:UserInstallation=" + (work / "lo").as_uri(), "--headless",
             "--convert-to", "pdf", "--outdir", work, deck], check=True)
        run(["pdftoppm", "-scale-to", "1920", "-jpeg", "-jpegopt", "quality=95",
             work / (deck.stem + ".pdf"), work / "slide"], check=True)
        pages = [page_meta(z, i, work / f"slide-{i}.jpg") for i in range(1, count + 1)]
        start, end = markup.split("__MOVIE__")
        start = start.replace("__PAGES__", json_data(pages)).replace("__CHAPTERS__", json_data(chapters))
        output = work / "show.html"
        with output.open("wb") as out, z.open(movies[0]) as video:
            out.write(start.encode())
            while chunk := video.read(3 * 1024 * 1024):
                out.write(b64encode(chunk))
            out.write(end.encode())
        output.replace(target)
        print(target, target.stat().st_size, "bytes")


if __name__ == "__main__":
    cli = ArgumentParser(description=__doc__)
    cli.add_argument("pptx", type=Path)
    cli.add_argument("html", type=Path)
    args = cli.parse_args()
    if args.html.suffix.lower() != ".html":
        cli.error("The output must be an HTML file")
    build(args.pptx.resolve(), args.html.resolve())
