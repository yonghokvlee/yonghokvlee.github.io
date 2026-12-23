# Deja como normales las cifras parejas (lnum) de Alegreya Sans: el lienzo no permite pedirlas y los montos se leen mejor.
import sys
from fontTools.ttLib import TTFont
for f in sys.argv[1:]:
    t = TTFont(f); m = {}
    for r in t["GSUB"].table.FeatureList.FeatureRecord:
        if r.FeatureTag == "lnum":
            for i in r.Feature.LookupListIndex:
                for s in t["GSUB"].table.LookupList.Lookup[i].SubTable: m.update(getattr(s, "ExtSubTable", s).mapping)
    for c in t["cmap"].tables:
        for d in range(48, 58):
            if c.cmap.get(d) in m: c.cmap[d] = m[c.cmap[d]]
    print(f, len(m)); t.save(f)
