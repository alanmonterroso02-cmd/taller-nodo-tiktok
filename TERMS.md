# Términos de Servicio - Taller Nodo TikTok Automation

**Última actualización:** 2026-12-06

## Descripción
Este repositorio contiene la automatización diaria que genera y publica videos educativos de electrónica y microcontroladores en la cuenta de TikTok **@tallernodo**.

## Uso
- El sistema se ejecuta automáticamente una vez al día (cron/GitHub Actions + Windows Task Scheduler).
- Genera guiones técnicos, sintetiza voz con ElevenLabs, renderiza video con Remotion (1080×1920, 30 fps) y publica/programa vía Content Posting API de TikTok.
- No hay interfaz de usuario pública; es una herramienta de backend para la cuenta propia.

## Datos
- **No se recopilan datos personales** de usuarios de TikTok.
- Solo se usan tokens OAuth de la cuenta **@tallernodo** (access_token, refresh_token, open_id) para:
  1. Publicar videos (`video.publish`)
  2. Leer métricas propias (`video.list`)
- Los tokens se almacenan localmente en `.tiktok-tokens.json` y en variables de entorno seguras (GitHub Secrets / `.env`). **Nunca se suben al repositorio**.

## Responsabilidad
- El contenido publicado es educativo (electrónica básica, ESP32, Arduino, circuitos).
- El autor no se hace responsable del uso que terceros den a la información mostrada en los videos.

## Contacto
- **Desarrollador:** alanmonterroso02@gmail.com
- **Repositorio:** https://github.com/alanmonterroso02-cmd/taller-nodo-tiktok
- **Cuenta TikTok:** @tallernodo

---
*Este documento cubre la automatización "Taller Nodo TikTok Automation" registrada en TikTok Developers.*