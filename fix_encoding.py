import glob, re

files = glob.glob('src/**/*.ts*', recursive=True) + glob.glob('public/*.json') + ['guion-electronica.txt']
# Common mojibake sequences (UTF-8 bytes decoded as Windows-1252/Latin-1)
pairs = [
    ('Ã±', 'ñ'), ('Ã³', 'ó'), ('Ã¡', 'á'), ('Ã©', 'é'), ('Ã­', 'í'), ('Ãº', 'ú'),
    ('Ã“', 'Ó'), ('Ã‘', 'Ñ'), ('Ãš', 'Ú'), ('Ã', 'Á'), ('Ã‰', 'É'),
    ('Â¿', '¿'), ('Â¡', '¡'), ('Â·', '·'), ('Â°', '°'), ('Â', ''),
    ('â€”', '—'), ('â€“', '–'), ('â€¦', '…'), ('â€œ', '“'), ('â€\x9d', '”'),
    ('â€™', '’'), ('â€˜', '‘'), ('â€º', '›'), ('â€¹', '‹'),
    ('\ufffd', ''),
]
for f in files:
    s = open(f, encoding='utf-8').read()
    orig = s
    hits = []
    for bad, good in pairs:
        if bad and bad in s:
            hits.append((bad, good, s.count(bad)))
            s = s.replace(bad, good)
    # Any remaining suspicious chars
    suspicious = sorted(set(c for c in s if ord(c) > 127))
    if s != orig:
        open(f, 'w', encoding='utf-8', newline='\n').write(s)
        print('FIXED', f, hits)
    badleft = [c for c in suspicious if c in ['Ã', 'Â', 'â', '\ufffd']]
    if badleft:
        print('REMAINS', f, [(c, hex(ord(c))) for c in badleft])
