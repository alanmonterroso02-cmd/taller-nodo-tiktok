s = open('src/configElectronica.ts', encoding='utf-8').read()
i = s.find('titulo1: "ELECTR')
seg = s[i:i+40]
print([hex(ord(c)) for c in seg])
print(seg.encode('unicode_escape').decode())
# count suspicious
for ch in ['\ufffd', '\u00d3', '\u00c9', '\u00cd', '\u00c1', '\u00da', '\u00d1', '\u03a9', '\u2192']:
    print(repr(ch), s.count(ch))
