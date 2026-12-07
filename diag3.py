s = open('src/configElectronica.ts', encoding='utf-8').read()
i = s.find('export const SUBTITLE_HIGHLIGHTS')
k = s.find('export const SCENES')
seg = s[i:k]
open('tmp_hl.txt', 'w', encoding='utf-8').write(seg)
# beats cierre
b = s.find('export const BEATS')
e = s.find('} as const;', b)
bt = s[b:e]
open('tmp_beats.txt', 'w', encoding='utf-8').write(bt)
