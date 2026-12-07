# -*- coding: utf-8 -*-
"""Elimina del alignment la frase del curso y desplaza lo posterior."""
import json

SRC = "public/voz-electronica.alignment-ORIGINAL.json"
DST = "public/voz-electronica.alignment.json"
SHIFT = 13.05
# Palabras (por texto normalizado) que forman el bloque a eliminar.
DROP_FIRST = "Si"
DROP_LAST = "diciembre."  # segunda aparición (la del bloque del curso)

data = json.load(open(SRC, encoding="utf-8"))
a = data["alignment"]
chars = a["characters"]
starts = a["character_start_times_seconds"]
ends = a["character_end_times_seconds"]

# Reconstruir palabras y sus rangos de caracteres.
words = []
i = 0
while i < len(chars):
    if chars[i].isspace():
        i += 1
        continue
    j = i
    while j < len(chars) and not chars[j].isspace():
        j += 1
    words.append((i, j - 1, "".join(chars[i:j])))
    i = j

# Localizar el bloque: desde el "Si" que precede a "quieres" hasta el
# segundo "diciembre." (el del curso).
si_idx = None
for k in range(len(words) - 1):
    if words[k][2] == "Si" and words[k + 1][2] == "quieres":
        si_idx = k
        break
if si_idx is None:
    raise SystemExit("No encontré el inicio del bloque del curso")

diciembre_idxs = [k for k, w in enumerate(words) if w[2] == "diciembre."]
if len(diciembre_idxs) < 2:
    raise SystemExit("No encontré el segundo 'diciembre.'")
drop_first = si_idx
drop_last = diciembre_idxs[1]
# Verificar que justo después viene "Sígueme".
if words[drop_last + 1][2] not in ("Sígueme", "Sigueme"):
    raise SystemExit(f"Después del bloque no viene Sígueme: {words[drop_last + 1][2]!r}")

char_from = words[drop_first][0]
char_to = words[drop_last][1]  # inclusive; el espacio posterior se elimina aparte
# Eliminar también los espacios inmediatamente posteriores hasta la siguiente palabra.
while char_to + 1 < len(chars) and chars[char_to + 1].isspace():
    char_to += 1

new_chars = []
new_starts = []
new_ends = []
for idx in range(len(chars)):
    if char_from <= idx <= char_to:
        continue
    t0 = starts[idx]
    t1 = ends[idx]
    if idx > char_to:
        t0 -= SHIFT
        t1 -= SHIFT
    new_chars.append(chars[idx])
    new_starts.append(round(t0, 6))
    new_ends.append(round(t1, 6))

a["characters"] = new_chars
a["character_start_times_seconds"] = new_starts
a["character_end_times_seconds"] = new_ends
json.dump(data, open(DST, "w", encoding="utf-8"), ensure_ascii=False)

print("Eliminadas palabras", drop_first, "a", drop_last)
print("Caracteres", len(chars), "->", len(new_chars))
print("Nuevo final", new_ends[-1])
