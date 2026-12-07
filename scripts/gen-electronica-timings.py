# -*- coding: utf-8 -*-
"""Regenera WORDS, SCENES, BEATS y SFX de configElectronica.ts.

Los tiempos salen del alignment real de ElevenLabs. No hay tiempos de
palabra escritos a mano: cada beat se busca en la narración.
"""
import json
import math
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ALIGN = os.path.join(ROOT, "public", "voz-electronica.alignment.json")
CONFIG = os.path.join(ROOT, "src", "configElectronica.ts")
FPS = 30

data = json.load(open(ALIGN, encoding="utf-8"))
a = data["alignment"]
RAW = []
current = ""
start = end = None
for ch, s, e in zip(a["characters"], a["character_start_times_seconds"], a["character_end_times_seconds"]):
    if ch.isspace():
        if current:
            RAW.append({"text": current, "start": start, "end": end})
            current = ""
            start = None
    else:
        if not current:
            start = s
        current += ch
        end = e
if current:
    RAW.append({"text": current, "start": start, "end": end})

DURATION = float(data["alignment"]["character_end_times_seconds"][-1])
# La duración real del MP3 la fija ffprobe; se conserva la del config si existe.
m = re.search(r"durationSeconds:\s*([0-9.]+)", open(CONFIG, encoding="utf-8").read())
if m:
    DURATION = float(m.group(1))
TOTAL_FRAMES = math.ceil(DURATION) * FPS


def low(w):
    return w["text"].lower()


def plain(w):
    return low(w).strip(".,;:!?\u00bf\u00a1")


def find_raw(text, occurrence=0, start_at=0):
    """Busca una palabra o frase normalizada y devuelve su índice en RAW."""
    parts = [p for p in text.lower().strip(".,;:!?\u00bf\u00a1").split() if p]
    hits = []
    for k in range(start_at, len(RAW) - len(parts) + 1):
        if [plain(RAW[k + j]) for j in range(len(parts))] == parts:
            hits.append(k)
    if occurrence >= len(hits):
        raise SystemExit(f"No encuentro {text!r} ocurrencia {occurrence} (hay {len(hits)})")
    return hits[occurrence]


# ---------------- Palabras en pantalla ----------------
DISPLAY = []
i = 0
while i < len(RAW):
    w = RAW[i]
    t = low(w)
    n1 = low(RAW[i + 1]) if i + 1 < len(RAW) else ""
    n2 = low(RAW[i + 2]) if i + 2 < len(RAW) else ""
    n3 = low(RAW[i + 3]) if i + 3 < len(RAW) else ""

    if t == "tres" and n1 == "punto" and n2 == "tres":
        if n3.startswith("voltios"):
            text = "3.3 V" + RAW[i + 3]["text"][len("voltios"):]
            end = RAW[i + 3]["end"]
            i += 4
        else:
            text = "3.3"
            end = RAW[i + 2]["end"]
            i += 3
        DISPLAY.append({"text": text, "start": w["start"], "end": end})
        continue

    if t == "cinco" and (n1.startswith("voltios") or n1 == "voltios."):
        text = "5 V" + RAW[i + 1]["text"][len("voltios"):]
        DISPLAY.append({"text": text, "start": w["start"], "end": RAW[i + 1]["end"]})
        i += 2
        continue

    if t == "doscientos" and n1 == "veinte" and n2.startswith("ohmios"):
        text = "220 \u03a9" + RAW[i + 2]["text"][len("ohmios"):]
        DISPLAY.append({"text": text, "start": w["start"], "end": RAW[i + 2]["end"]})
        i += 3
        continue

    text = w["text"]
    if t == "siete":
        text = "7"
    elif t == "diez" and i > 0 and low(RAW[i - 1]) == "al":
        text = "10"
    elif t == "cuatro" and i + 1 < len(RAW) and low(RAW[i + 1]) == "de":
        text = "4"
    elif t == "cinco.":
        text = "5 V."
    elif t == "whatsapp,":
        text = "WHATSAPP,"
    elif t == "whatsapp":
        text = "WHATSAPP"

    DISPLAY.append({"text": text, "start": w["start"], "end": w["end"]})
    i += 1


# ---------------- Escenas ----------------
SCENE_KEYS = ["gancho", "voltaje", "corriente", "camino", "voltajes", "resistencia", "protoboard", "cierre"]
SCENE_STARTS = [
    ("Empecemos", 0),
    ("Ahora", 1),
    ("Para", 0),
    ("Ahora", 2),
    ("Sigue", 0),
    ("Por", 0),
    ("Resumiendo", 0),
]
# La escena 5 empieza en el segundo "Ahora" (el primero es "Ahora, la corriente").
# La lista anterior usa ocurrencias de forma explícita:
BOUNDARY_TOKENS = [
    find_raw("Empecemos", 0),
    find_raw("Ahora", 0),
    find_raw("Para", 0),
    find_raw("Ahora", 1),
    find_raw("Sigue", 0),
    find_raw("Por \u00faltimo", 0),
    find_raw("Resumiendo", 0),
]
boundaries_raw = [0] + BOUNDARY_TOKENS + [len(RAW)]
scene_start_seconds = [RAW[b]["start"] for b in boundaries_raw[:-1]]

boundaries_display = []
di = 0
for b in boundaries_raw:
    if b >= len(RAW):
        boundaries_display.append(len(DISPLAY))
        continue
    t = RAW[b]["start"]
    while di < len(DISPLAY) and DISPLAY[di]["start"] < t - 1e-6:
        di += 1
    boundaries_display.append(di)

SCENES = []
for idx, key in enumerate(SCENE_KEYS):
    wf = boundaries_display[idx]
    wt = boundaries_display[idx + 1]
    start_s = scene_start_seconds[idx]
    start_frame = 0 if idx == 0 else math.floor(start_s * FPS)
    next_frame = TOTAL_FRAMES if idx == len(SCENE_KEYS) - 1 else math.floor(scene_start_seconds[idx + 1] * FPS)
    SCENES.append({
        "key": key,
        "startFrame": start_frame,
        "durationInFrames": next_frame - start_frame,
        "wordFrom": wf,
        "wordTo": wt,
        "startSeconds": start_s,
    })

SCENE_BY_KEY = {s["key"]: s for s in SCENES}


def beat(scene, text, occurrence=0):
    """Frame local de una palabra/frase dentro de su escena."""
    s = SCENE_BY_KEY[scene]
    scene_idx = SCENE_KEYS.index(scene)
    lo = boundaries_raw[scene_idx]
    hi = boundaries_raw[scene_idx + 1]
    parts = [p for p in text.lower().strip(".,;:!?\u00bf\u00a1").split() if p]
    hits = []
    for k in range(lo, hi - len(parts) + 1):
        if [plain(RAW[k + j]) for j in range(len(parts))] == parts:
            hits.append(k)
    if occurrence >= len(hits):
        raise SystemExit(f"No encuentro {text!r} ocurrencia {occurrence} en {scene} (hay {len(hits)})")
    idx = hits[occurrence]
    local = round((RAW[idx]["start"] - s["startSeconds"]) * FPS)
    return max(0, min(s["durationInFrames"] - 1, local))


# ---------------- Beats ----------------
B = {}
B["ganchoSoy"] = beat("gancho", "Soy")
B["ganchoClaudyan"] = beat("gancho", "Claudyan")
B["ganchoTitulo"] = beat("gancho", "necesitas")
B["ganchoLed"] = beat("gancho", "LED?")
B["ganchoTres"] = beat("gancho", "tres")
B["ganchoVamos"] = beat("gancho", "Vamos")

B["voltajeTitulo"] = beat("voltaje", "voltaje")
B["voltajeTanque"] = beat("voltaje", "tanque")
B["voltajePresion"] = beat("voltaje", "presi\u00f3n")
B["voltajeAlto"] = beat("voltaje", "alto", 1)
B["voltajeUnidad"] = beat("voltaje", "voltios")

B["corrienteTitulo"] = beat("corriente", "corriente")
B["corrienteFlujo"] = beat("corriente", "fluye")
B["corrienteUnidad"] = beat("corriente", "amperios")
B["corrientePoca"] = beat("corriente", "Muy")
B["corrienteDemasiada"] = beat("corriente", "demasiada")
B["corrienteJusta"] = round((B["corrientePoca"] + B["corrienteDemasiada"]) / 2)

B["caminoTitulo"] = beat("camino", "camino")
B["caminoLazo"] = beat("camino", "camino")
B["caminoPositivo"] = beat("camino", "positivo")
B["caminoGnd"] = beat("camino", "GND")
B["caminoCorta"] = beat("camino", "corta")
B["caminoTodosGnd"] = beat("camino", "todos")

B["voltajesTitulo"] = beat("voltajes", "tres")
B["voltajesTres"] = beat("voltajes", "tres")
B["voltajesCinco"] = beat("voltajes", "cinco")
B["voltajesEsp32"] = beat("voltajes", "ESP32")
B["voltajesPines"] = beat("voltajes", "pines")
B["voltajesPeligro"] = beat("voltajes", "cinco", 1)
B["voltajesArduino"] = beat("voltajes", "Arduino")
B["voltajesRevisa"] = beat("voltajes", "revisa")

B["resistenciaTitulo"] = beat("resistencia", "resistencia")
B["resistenciaAngosta"] = beat("resistencia", "angosta")
B["resistenciaLed"] = beat("resistencia", "LED", 0)
B["resistenciaQuema"] = beat("resistencia", "quema", 0)
B["resistenciaDoscientos"] = beat("resistencia", "doscientos")
B["resistenciaOhmios"] = beat("resistencia", "ohmios")
B["resistenciaLarga"] = beat("resistencia", "larga")
B["resistenciaCorta"] = beat("resistencia", "corta")

B["protoboardTitulo"] = beat("protoboard", "protoboard")
B["protoboardCinco"] = beat("protoboard", "cinco")
B["protoboardConectados"] = beat("protoboard", "conectados")
B["protoboardRieles"] = beat("protoboard", "rieles")
B["protoboardPositivo"] = beat("protoboard", "positivo")
B["protoboardGnd"] = beat("protoboard", "GND")
B["protoboardRanura"] = beat("protoboard", "ranura")
B["protoboardMitades"] = beat("protoboard", "mitades")
B["protoboardRevisa"] = beat("protoboard", "revisa")
# Las piezas se montan durante "revisa en qué columna enchufaste cada pata".
ini = beat("protoboard", "revisa")
fin = beat("protoboard", "pata")
B["protoboardCableGpio"] = ini
B["protoboardResistencia"] = round(ini + (fin - ini) * 0.25)
B["protoboardLed"] = round(ini + (fin - ini) * 0.50)
B["protoboardCableGnd"] = round(ini + (fin - ini) * 0.75)
B["protoboardEncendido"] = fin

B["cierreTarjeta0"] = beat("cierre", "Resumiendo")
B["cierreTarjeta1"] = beat("cierre", "voltaje")
B["cierreTarjeta2"] = beat("cierre", "corriente")
B["cierreTarjeta3"] = beat("cierre", "GND")
B["cierreTarjeta4"] = beat("cierre", "ESP32")
B["cierreResistencia"] = beat("cierre", "resistencia")
B["cierreSigueme"] = beat("cierre", "S\u00edgueme")
B["cierreVideo"] = beat("cierre", "video")

BEAT_ORDER = [
    "ganchoSoy", "ganchoClaudyan", "ganchoTitulo", "ganchoLed", "ganchoTres", "ganchoVamos",
    "voltajeTitulo", "voltajeTanque", "voltajePresion", "voltajeAlto", "voltajeUnidad",
    "corrienteTitulo", "corrienteFlujo", "corrienteUnidad", "corrientePoca", "corrienteJusta", "corrienteDemasiada",
    "caminoTitulo", "caminoLazo", "caminoPositivo", "caminoGnd", "caminoCorta", "caminoTodosGnd",
    "voltajesTitulo", "voltajesTres", "voltajesCinco", "voltajesEsp32", "voltajesPines", "voltajesPeligro",
    "voltajesArduino", "voltajesRevisa",
    "resistenciaTitulo", "resistenciaAngosta", "resistenciaLed", "resistenciaQuema", "resistenciaDoscientos",
    "resistenciaOhmios", "resistenciaLarga", "resistenciaCorta",
    "protoboardTitulo", "protoboardCinco", "protoboardConectados", "protoboardRieles", "protoboardPositivo",
    "protoboardGnd", "protoboardRanura", "protoboardMitades", "protoboardRevisa", "protoboardCableGpio",
    "protoboardResistencia", "protoboardLed", "protoboardCableGnd", "protoboardEncendido",
    "cierreTarjeta0", "cierreTarjeta1", "cierreTarjeta2", "cierreTarjeta3", "cierreTarjeta4",
    "cierreResistencia", "cierreSigueme", "cierreVideo",
]


def scene_for(key):
    return max((s for s in SCENES if key.startswith(s["key"])), key=lambda s: len(s["key"]))


# ---------------- SFX ----------------
SFX = []


def add(name, frame, vol):
    if 0 <= frame < TOTAL_FRAMES:
        SFX.append({"file": name, "frame": int(frame), "volume": vol})


for s in SCENES:
    add("whoosh.wav", s["startFrame"], 0.15)

POP_KEYS = [
    "ganchoSoy", "ganchoClaudyan", "ganchoTitulo", "ganchoTres", "ganchoVamos",
    "voltajeTanque", "voltajePresion", "voltajeAlto", "voltajeUnidad",
    "corrienteFlujo", "corrienteUnidad", "corrientePoca", "corrienteJusta", "corrienteDemasiada",
    "caminoLazo", "caminoPositivo", "caminoGnd", "caminoCorta", "caminoTodosGnd",
    "voltajesTres", "voltajesCinco", "voltajesEsp32", "voltajesPines", "voltajesPeligro",
    "voltajesArduino", "voltajesRevisa",
    "resistenciaAngosta", "resistenciaLed", "resistenciaQuema", "resistenciaDoscientos",
    "resistenciaOhmios", "resistenciaLarga", "resistenciaCorta",
    "protoboardCinco", "protoboardConectados", "protoboardRieles", "protoboardPositivo",
    "protoboardGnd", "protoboardRanura", "protoboardMitades", "protoboardRevisa",
    "protoboardCableGpio", "protoboardResistencia", "protoboardLed", "protoboardCableGnd",
    "cierreTarjeta0", "cierreTarjeta1", "cierreTarjeta2", "cierreTarjeta3", "cierreTarjeta4",
    "cierreResistencia", "cierreSigueme", "cierreVideo",
]
for key in POP_KEYS:
    add("pop.wav", scene_for(key)["startFrame"] + B[key], 0.18)

for key in ["ganchoLed", "corrienteDemasiada", "caminoCorta", "voltajesPeligro", "resistenciaQuema"]:
    add("zap.wav", scene_for(key)["startFrame"] + B[key], 0.19)

for key in ["voltajeUnidad", "corrienteJusta", "caminoTodosGnd", "voltajesRevisa", "resistenciaOhmios",
            "resistenciaCorta", "protoboardEncendido", "cierreVideo"]:
    add("ding.wav", scene_for(key)["startFrame"] + B[key], 0.15)

SFX.sort(key=lambda x: (x["frame"], x["file"]))


# ---------------- Serialización ----------------
def ts_words():
    lines = ["export const WORDS: WordTiming[] = ["]
    for w in DISPLAY:
        lines.append(f'  {{ text: {json.dumps(w["text"], ensure_ascii=False)}, start: {round(w["start"], 3)}, end: {round(w["end"], 3)} }},')
    lines.append("];")
    return "\n".join(lines)


def ts_scenes():
    lines = ["export const SCENES: Record<SceneKey, SceneTiming> = {"]
    for s in SCENES:
        lines.append(f"  {s['key']}: {{")
        lines.append(f"    startFrame: {s['startFrame']},")
        lines.append(f"    durationInFrames: {s['durationInFrames']},")
        lines.append(f"    wordFrom: {s['wordFrom']},")
        lines.append(f"    wordTo: {s['wordTo']},")
        lines.append(f"    startSeconds: {round(s['startSeconds'], 3)},")
        lines.append("  },")
    lines.append("};")
    return "\n".join(lines)


def ts_beats():
    lines = ["export const BEATS = {"]
    for k in BEAT_ORDER:
        lines.append(f"  {k}: {B[k]},")
    lines.append("} as const;")
    return "\n".join(lines)


def ts_sfx():
    lines = ["export const SFX: { file: string; frame: number; volume: number }[] = ["]
    for s in SFX:
        lines.append(f'  {{ file: "{s["file"]}", frame: {s["frame"]}, volume: {s["volume"]} }},')
    lines.append("];")
    return "\n".join(lines)


cfg = open(CONFIG, encoding="utf-8").read()
cfg = re.sub(r"export const WORDS: WordTiming\[\] = \[.*?\n\];", ts_words(), cfg, flags=re.S)
cfg = re.sub(r"export const SCENES: Record<SceneKey, SceneTiming> = \{.*?\n\};", ts_scenes(), cfg, flags=re.S)
cfg = re.sub(r"export const BEATS = \{.*?\n\} as const;", ts_beats(), cfg, flags=re.S)
cfg = re.sub(r"export const SFX: \{ file: string; frame: number; volume: number \}\[\] = \[.*?\n\];", ts_sfx(), cfg, flags=re.S)
cfg = re.sub(r"durationInFrames: \d+,", f"durationInFrames: {TOTAL_FRAMES},", cfg, count=1)
cfg = re.sub(r"durationSeconds: [0-9.]+,", f"durationSeconds: {DURATION},", cfg, count=1)
open(CONFIG, "w", encoding="utf-8", newline="\n").write(cfg)

print(f"OK {CONFIG}")
print(f"Audio {DURATION} s -> {TOTAL_FRAMES} frames")
for s in SCENES:
    print(s["key"], s["startFrame"], s["durationInFrames"], s["wordFrom"], s["wordTo"])
print("BEATS", len(B), "SFX", len(SFX))
for k in BEAT_ORDER:
    print(k, B[k])
