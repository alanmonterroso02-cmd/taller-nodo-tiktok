s = open('src/configElectronica.ts', encoding='utf-8').read()
out = []
for needle in ['OHMIOS (', 'PATA LARGA', 'PATA CORTA', '220 ', 'RESISTENCIA DE', 'SEPARA', 'DOS MITADES', '3.3 V CONTRA', 'CURSO ESP32']:
    i = s.find(needle)
    seg = s[i:i+45]
    out.append(needle + ' => ' + seg.encode('unicode_escape').decode())
open('diag_out.txt','w',encoding='utf-8').write('\n'.join(out))
