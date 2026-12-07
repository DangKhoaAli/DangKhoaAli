"""Validate the rendered Neural Orbit assets, local references and size limits."""
from pathlib import Path
import re
import xml.etree.ElementTree as ET
root = Path(__file__).resolve().parents[1]
base = root / "assets/orbit-v4"
svgs = sorted(base.glob("*.svg"))
assert len(svgs) == 36, f"Expected 36 SVGs, got {len(svgs)}"
total = 0
for p in svgs:
    data = p.read_bytes()
    total += len(data)
    assert len(data) < 300_000, (p.name, "individual size")
    tree = ET.fromstring(data)
    assert tree.attrib["viewBox"].split()[:3] == ["0", "0", "1000"], p.name
    assert "prefers-reduced-motion" in data.decode(), p.name
    assert tree.find("{http://www.w3.org/2000/svg}title") is not None, p.name
    assert tree.find("{http://www.w3.org/2000/svg}desc") is not None, p.name
    for el in tree.iter():
        tag = el.tag.rsplit("}", 1)[-1]
        assert tag not in ("script", "foreignObject", "image", "text"), (p.name, tag)
        for k, v in el.attrib.items():
            assert not k.lower().startswith("on"), (p.name, k)
            if k.rsplit("}", 1)[-1] == "href":
                assert v.startswith("#"), (p.name, v)
    assert b"@import" not in data and b"@font-face" not in data, p.name
assert total < 1_500_000, total
readme = (root / "README.md").read_text(encoding="utf-8")
for target in re.findall(r'(?:src|srcset)="(\./assets/[^"]+)"', readme):
    assert (root / target).is_file(), target
for tag in re.findall(r"<img\b[^>]+>", readme):
    assert re.search(r'\balt="[^"]+"', tag), tag
assert not re.search(r"<(?:script|iframe|style)\b", readme, re.I)
print(f"PASS: {len(svgs)} SVGs, {total:,} bytes; XML, local assets, reduced motion, outline text and alt checks.")
