"""
Genera voz con Edge TTS (gratis) y devuelve límites de palabra.

Uso:
  python scripts/edge_tts_words.py <texto.txt> <salida.mp3> <salida.json> [voz] [rate]

Ejemplo:
  python scripts/edge_tts_words.py guion.txt voz.mp3 voz.words.json es-GT-AndresNeural +5%

Salida JSON:
  { "voice": "...", "duration": 12.3, "words": [{ "text": "...", "start": 0.1, "end": 0.4 }] }
"""
import asyncio
import json
import sys

import edge_tts


async def main() -> None:
    if len(sys.argv) < 4:
        print(
            "Uso: python scripts/edge_tts_words.py <texto.txt> <salida.mp3> <salida.json> [voz] [rate]"
        )
        sys.exit(1)

    texto_path, mp3_path, json_path = sys.argv[1], sys.argv[2], sys.argv[3]
    voz = sys.argv[4] if len(sys.argv) > 4 else "es-GT-AndresNeural"
    rate = sys.argv[5] if len(sys.argv) > 5 else "+5%"

    with open(texto_path, "r", encoding="utf-8") as f:
        texto = " ".join(f.read().split())

    comunicador = edge_tts.Communicate(
        texto, voz, rate=rate, boundary="WordBoundary"
    )
    palabras = []
    with open(mp3_path, "wb") as audio:
        async for trozo in comunicador.stream():
            if trozo["type"] == "audio":
                audio.write(trozo["data"])
            elif trozo["type"] == "WordBoundary":
                inicio = trozo["offset"] / 10_000_000
                duracion = trozo["duration"] / 10_000_000
                palabras.append(
                    {
                        "text": trozo["text"],
                        "start": round(inicio, 4),
                        "end": round(inicio + duracion, 4),
                    }
                )

    duracion_total = max((p["end"] for p in palabras), default=0.0)
    salida = {
        "voice": voz,
        "rate": rate,
        "duration": round(duracion_total, 4),
        "words": palabras,
    }
    with open(json_path, "w", encoding="utf-8") as f:
        json.dump(salida, f, ensure_ascii=False, indent=2)

    print(json.dumps({"ok": True, "words": len(palabras), "duration": duracion_total}))


if __name__ == "__main__":
    asyncio.run(main())
