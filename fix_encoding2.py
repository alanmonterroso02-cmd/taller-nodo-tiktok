import glob

files = glob.glob('src/**/*.ts*', recursive=True) + glob.glob('public/*.json') + ['guion-electronica.txt']
pairs = [
    ('\u00c3\u00b1', '\u00f1'),
    ('\u00c3\u00b3', '\u00f3'),
    ('\u00c3\u00a1', '\u00e1'),
    ('\u00c3\u00a9', '\u00e9'),
    ('\u00c3\u00ad', '\u00ed'),
    ('\u00c3\u00ba', '\u00fa'),
    ('\u00c3\u201c', '\u00d3'),
    ('\u00c3\u2018', '\u00d1'),
    ('\u00c3\u0161', '\u00da'),
    ('\u00c3\u0081', '\u00c1'),
    ('\u00c3\u0089', '\u00c9'),
    ('\u00c2\u00bf', '\u00bf'),
    ('\u00c2\u00a1', '\u00a1'),
    ('\u00c2\u00b7', '\u00b7'),
    ('\u00c2\u00b0', '\u00b0'),
    ('\u00e2\u20ac\u201d', '\u2014'),
    ('\u00e2\u20ac\u201c', '\u2013'),
    ('\u00e2\u20ac\u00a6', '\u2026'),
    ('\u00e2\u20ac\u0153', '\u201c'),
    ('\u00e2\u20ac\u009d', '\u201d'),
    ('\u00e2\u20ac\u2122', '\u2019'),
    ('\u00e2\u20ac\u02dc', '\u2018'),
    ('\u00c2', ''),
]
for f in files:
    s = open(f, encoding='utf-8').read()
    orig = s
    hits = []
    for bad, good in pairs:
        if bad and bad in s:
            hits.append((bad.encode('unicode_escape').decode(), s.count(bad)))
            s = s.replace(bad, good)
    if s != orig:
        open(f, 'w', encoding='utf-8', newline='\n').write(s)
        print('FIXED', f, hits)
    if '\ufffd' in s:
        for line_no, line in enumerate(s.splitlines(), 1):
            if '\ufffd' in line:
                print('FFFD', f, line_no, line.encode('unicode_escape').decode()[:200])
