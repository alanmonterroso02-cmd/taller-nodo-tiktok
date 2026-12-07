# Política de Privacidad - Taller Nodo TikTok Automation

**Última actualización:** 2026-12-06

## Resumen
Esta automatización (**Taller Nodo TikTok Automation**) **no recopila, almacena ni comparte datos personales** de usuarios de TikTok ni de terceros.

## Qué datos se usan
Solo se utilizan **credenciales OAuth de la cuenta propia @tallernodo**:

| Dato | Propósito | Almacenamiento |
|------|-----------|----------------|
| `access_token` | Publicar videos y leer métricas propias | Memoria del proceso + `.tiktok-tokens.json` (local) |
| `refresh_token` | Renovar `access_token` sin intervención manual | `.tiktok-tokens.json` (local) |
| `open_id` | Identificar la cuenta de TikTok | `.tiktok-tokens.json` (local) |
| `client_key` / `client_secret` | Identificar la app en TikTok Developers | Variables de entorno (`.env`, GitHub Secrets) |

**Ninguno de estos datos sale del servidor/PC donde corre el script.**

## Qué NO se hace
- ❌ No se trackean usuarios, IPs, dispositivos ni comportamiento.
- ❌ No se usan cookies, píxeles, ni analytics de terceros.
- ❌ No se comparten tokens con terceros.
- ❌ No se accede a datos de otras cuentas de TikTok.
- ❌ No se envían datos a servidores externos (salvo API oficial de TikTok y ElevenLabs para TTS).

## Seguridad
- Tokens OAuth rotan automáticamente vía `refresh_token`.
- `.env` y `.tiktok-tokens.json` están en `.gitignore` (nunca en git).
- En CI/CD (GitHub Actions) los secretos están en **Settings → Secrets → Actions**.
- ElevenLabs API Key solo se usa para síntesis de voz (texto → audio), no se envían datos de usuario.

## Derechos del titular de la cuenta (@tallernodo)
- Puede revocar la app en cualquier momento desde **TikTok → Seguridad → Apps autorizadas**.
- Al revocar, la automatización deja de funcionar (error 401) hasta re-autorizar.

## Cambios
Cualquier cambio en esta política se reflejará en este archivo con nueva fecha.

## Contacto
- **Desarrollador:** alanmonterroso02@gmail.com
- **Repositorio:** https://github.com/alanmonterroso02-cmd/taller-nodo-tiktok
- **Cuenta TikTok:** @tallernodo

---
*Política válida para la app "Taller Nodo Auto" registrada en TikTok Developers.*