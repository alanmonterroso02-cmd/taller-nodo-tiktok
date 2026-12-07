import glob, unicodedata
files = glob.glob('src/**/*.ts*', recursive=True) + glob.glob('public/*.json')
tokens = ['\u00c3', '\u00c2', '\u00e2\u20ac', '\ufffd', '\u01ed', '\ufffd\ufffd', '\u00e2\u20ac\u2122']
for f in files:
    s = open(f, encoding='utf-8').read()
    bad = {}
    for t in tokens:
        c = s.count(t)
        if c:
            bad[repr(t)] = c
    if bad:
        print(f, bad)
        for line_no, line in enumerate(s.splitlines(), 1):
            if any(t in line for t in tokens):
                print('   ', line_no, repr(line[:160]))
