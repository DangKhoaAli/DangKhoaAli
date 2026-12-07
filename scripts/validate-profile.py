from pathlib import Path
import re, json, xml.etree.ElementTree as ET
root=Path(__file__).resolve().parents[1]
base=root/"assets/orbit-v4"
svgs=sorted(base.glob("*.svg"))
assert len(svgs)==52, len(svgs)
tokens=json.loads((root/"scripts/design-tokens.json").read_text())
fonts=json.loads((root/"scripts/orbit-font-outlines.json").read_text())
viet="ĐđĂăÂâÊêÔôƠơƯưẤấẦầẨẩẪẫẬậỂểỄễỆệỐốỒồỔổỖỗỘộỚớỜờỞởỠỡỢợỨứỪừỬửỮữỰự"
for role,glyphs in fonts.items():
    assert all(c in glyphs and glyphs[c][1] for c in viet), role
def lum(hex):
    rgb=[int(hex[i:i+2],16)/255 for i in (1,3,5)]
    return sum(w*(c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4) for c,w in zip(rgb,(.2126,.7152,.0722)))
for name,theme in tokens["themes"].items():
    for key in ("text","muted","cyan"):
        for surface in ("bg","bg2","card"):
            a,b=sorted([lum(theme[key]),lum(theme[surface])])
            assert (b+.05)/(a+.05)>=4.5,(name,key,surface)
total=0
for p in svgs:
    raw=p.read_bytes(); total+=len(raw)
    assert len(raw)<300000,(p.name,"size")
    s=raw.decode(); tree=ET.fromstring(raw)
    assert tree.attrib["viewBox"].split()[:3]==["0","0","1000"],p.name
    assert "prefers-reduced-motion" in s and "animation:none!important" in s,p.name
    assert ":hover" not in s and "@import" not in s and "@font-face" not in s,p.name
    assert tree.find("{http://www.w3.org/2000/svg}title") is not None and tree.find("{http://www.w3.org/2000/svg}desc") is not None,p.name
    ids={el.attrib["id"] for el in tree.iter() if "id" in el.attrib}
    for el in tree.iter():
        tag=el.tag.rsplit("}",1)[-1]
        assert tag not in ("script","foreignObject","image","text"),(p.name,tag)
        if "data-z" in el.attrib: assert int(el.attrib["data-z"]) in tokens["font"]["sizes"],(p.name,el.attrib)
        for k,v in el.attrib.items():
            assert not k.lower().startswith("on"),(p.name,k)
            if k.rsplit("}",1)[-1]=="href": assert v.startswith("#") and v[1:] in ids,(p.name,v)
            for id in re.findall(r"url\(#([^)]*)\)",v): assert id in ids,(p.name,id)
assert total<1500000,total
readme=(root/"README.md").read_text()
for target in re.findall(r'(?:src|srcset)="(\./assets/[^"]+)"',readme): assert (root/target).is_file(),target
for tag in re.findall(r"<img\b[^>]+>",readme): assert re.search(r'\balt="[^"]+"',tag),tag
assert not re.search(r"<(?:script|iframe|style)\b",readme,re.I)
assert "link-cv-" not in readme and "link-linkedin-" not in readme
assert "<details>" in readme
for url in ("https://github.com/DangKhoaAli/EntityFlow","https://github.com/Irthn1311/PACT-ANN-Paper","https://github.com/Luphuc2005/MathMate"): assert f'href="{url}"' in readme
snap=json.loads((root/"scripts/orbit-activity-snapshot.json").read_text())
days=[d for w in snap["weeks"] for d in w["contributionDays"]]
assert sum(d["contributionCount"] for d in days)==snap["total"]
print(f"PASS: {len(svgs)} SVGs, {total:,} bytes; XML, glyph coverage, type scale, contrast, safe markup, local assets, reduced motion and actual project links.")
