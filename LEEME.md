# Electrónica básica para tu ESP32 — TikTok

Video vertical de TikTok que explica, con la mascota Claudyan, los conceptos
básicos de electrónica necesarios antes de usar un ESP32.

## Archivos entregables

| Archivo | Descripción |
| --- | --- |
| `electronica-basica-tiktok.mp4` | Video final listo para subir |
| `voz-electronica.mp3` | Voz en off (Liam) sincronizada |
| `publicacion.md` | Descripción, hashtags, hooks y comentario fijado |
| `LEEME.md` | Este archivo |

## Ficha técnica

- **Resolución:** 1080 × 1920 (9:16)
- **FPS:** 30
- **Duración:** 159.190 s (2 min 39 s) · 4800 frames
- **Video:** H.264 (yuv420p)
- **Audio:** AAC 48 kHz
- **Voz:** Liam · ElevenLabs `eleven_multilingual_v2` · velocidad 1.05
  · stability 0.4 · similarity 0.75 · style 0.35
- **Tipografía:** Poppins 800
- **Fondo:** `#0f172a` · paleta verde/cian/amarillo (naranja solo para Claudyan)

## Pronunciación

La voz usa la grafía **«Claudyan»**, que se lee **«Clau-dian»** y coincide con
los videos anteriores de Taller Nodo. En pantalla siempre aparece **CLAUDYAN**.

## Estructura (8 escenas)

1. **Gancho** — bienvenida, presentación y preguntas.
2. **Voltaje = presión** — analogía del tanque de agua.
3. **Corriente = flujo** — agua que circula; poca / justa / demasiada.
4. **Camino completo** — positivo, componente, GND y corte.
5. **3.3 V vs 5 V** — ESP32 contra Arduino Uno y riesgo de daño.
6. **Resistencia** — tubería angosta, 220 Ω y polaridad del LED.
7. **Protoboard** — columnas, rieles y ranura central.
8. **Cierre** — resumen y llamada a seguir (el curso va solo en la descripción).

## Reproducir / volver a renderizar

```bash
cd C:\Users\Admin\microcontrolador-video
npx remotion studio                                   # previsualizar
npx remotion render ElectronicaBasicaTikTok out/electronica-basica-tiktok.mp4
```

## Notas

- La voz y el `alignment.json` se recortaron para quitar la promoción del curso
  del video; la oferta queda únicamente en `publicacion.md`. El resto del guion
  se mantiene completo y la velocidad sigue en 1.05.
- Los tiempos de escena, beats y efectos se generan desde el alignment real con
  `scripts/gen-electronica-timings.py`.
