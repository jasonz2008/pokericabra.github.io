"""Build the public game directories from the original exports and compact demo packs."""
import gzip
import hashlib
import html
import json
import math
import re
import shutil
import sys
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "play"
PLAYER = ROOT / "tools" / "web-player"
TARGET = Path(sys.argv[1]).resolve() / "play"
TARGET.mkdir(parents=True, exist_ok=True)
shutil.copytree(SOURCE / "dotleaf", TARGET / "dotleaf", dirs_exist_ok=True)
common = TARGET / "player"
common.mkdir(exist_ok=True)
for name in ("player.css", "player.js"):
    shutil.copyfile(PLAYER / name, common / name)


def fingerprint(data):
    return hashlib.sha256(data).hexdigest()[:12]


def runtime(source):
    wasm = (source / "index.wasm").read_bytes()
    js = (source / "index.js").read_text(encoding="utf-8")
    # Keep the native export API and worklets. Supply a decoded WASM response on
    # static hosts without custom Content-Encoding headers.
    upstream = 'loadPromise = preloader.loadPromise(`${loadPath}.wasm`, size, true);'
    signature = 'Engine.load = function (basePath, size) {'
    if js.count(upstream) != 1 or js.count(signature) != 1:
        raise ValueError(f"Review the loader for the new Godot export in {source}")
    js = js.replace(signature, 'Engine.load = function (basePath, size, response) {')
    js = js.replace(upstream, 'loadPromise = response ? Promise.resolve(response) : preloader.loadPromise(`${loadPath}.wasm`, size, true);')
    paths = sorted(source.glob("index.*worklet.js"))
    digest = hashlib.sha256(wasm)
    digest.update(js.encode())
    for path in paths:
        digest.update(path.read_bytes())
    key = "runtime-" + digest.hexdigest()[:12]
    if key not in runtimes:
        folder = common / key
        folder.mkdir(exist_ok=True)
        payload = gzip.compress(wasm, compresslevel=9, mtime=0)
        (folder / "index.wasm.gz").write_bytes(payload)
        (folder / "index.js").write_text(js, encoding="utf-8")
        for path in paths:
            shutil.copyfile(path, folder / path.name)
        runtimes[key] = len(payload)
    return f"/play/player/{key}/index", runtimes[key]


def redirect(alias, route):
    alias.mkdir(parents=True, exist_ok=True)
    (alias / "index.html").write_text(
        f'<!doctype html><meta charset="utf-8"><title>Game demo</title>'
        f'<script>location.replace("{route}"+location.search+location.hash)</script>'
        f'<meta http-equiv="refresh" content="0;url={route}">'
        f'<a href="{route}">Play demo · 网页试玩</a>', encoding="utf-8")


template = (PLAYER / "player.html").read_text(encoding="utf-8")
home = (ROOT / "index.html").read_text(encoding="utf-8")
games = json.loads(re.search(r'<script id="portfolio-data" type="application/json">(.*?)</script>', home, re.S)[1])
runtimes = {}
download_sizes = {}
for game in games:
    if not game.get("play"):
        continue
    slug = game["id"]
    route = game["play"].split("?")[0]
    source = SOURCE / route.strip("/").split("/")[-1]
    destination = TARGET / source.name
    redirect(TARGET / "demos" / slug, route)
    if slug == "one-more-game":
        shutil.copytree(source / "compact", destination, dirs_exist_ok=True)
        continue
    destination.mkdir(exist_ok=True)
    pack = (source / "game.pck.gz").read_bytes()
    pack_name = f"game-{fingerprint(pack)}.pck.gz"
    (destination / pack_name).write_bytes(pack)
    for notice in source.glob("*.txt"):
        shutil.copyfile(notice, destination / notice.name)
    base, size = runtime(source)
    original_html = (source / "index.html").read_text(encoding="utf-8")
    original_config = json.loads(re.search(r'const GODOT_CONFIG = (\{.*?\});', original_html, re.S)[1])
    config = {"id":slug, "runtime":base, "runtimeBytes":size, "pack":pack_name, "packBytes":len(pack), "args":original_config["args"]}
    output = template.replace("{{CONFIG}}", json.dumps(config)).replace("{{TITLE}}", html.escape(game["name"]))
    output = output.replace("{{ID}}", slug).replace("{{ART}}", game.get("artPreview",game["art"])).replace("{{RUNTIME}}", base)
    (destination / "index.html").write_text(output, encoding="utf-8")
    download_sizes[slug] = math.ceil((len(pack) + size) / 1_000_000)
    print(f"{slug}: {len(pack):,} game bytes + {size:,} runtime bytes")

# Show the approximate cold download before visitors open a native game.
for name in ("index.html", "zh/index.html"):
    page = TARGET.parent / name
    markup = page.read_text(encoding="utf-8")
    data = re.search(r'(<script id="portfolio-data" type="application/json">)(.*?)(</script>)', markup, re.S)
    entries = json.loads(data[2])
    for entry in entries:
        if entry["id"] in download_sizes:
            entry["downloadMB"] = download_sizes[entry["id"]]
    page.write_text(markup[:data.start(2)] + json.dumps(entries, ensure_ascii=False, indent=2) + markup[data.end(2):], encoding="utf-8")
