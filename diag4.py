s = open('src/configElectronica.ts', encoding='utf-8').read()
i = s.find('botonActivo')
seg = s[i:i+40]
print([hex(ord(c)) for c in seg])
print(seg.encode('unicode_escape').decode())
