/**
 * Genera los SFX sintéticos si faltan (whoosh, pop, ding, zap).
 * Sin dependencias: escribe WAV PCM 16-bit mono a 44.1 kHz.
 * Se llama desde render-run.mjs para que el repo o CI no dependan de binarios.
 */
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const SR = 44100;

function wav(samples) {
  const dataBytes = samples.length * 2;
  const buf = Buffer.alloc(44 + dataBytes);
  buf.write("RIFF", 0);
  buf.writeUInt32LE(36 + dataBytes, 4);
  buf.write("WAVE", 8);
  buf.write("fmt ", 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write("data", 36);
  buf.writeUInt32LE(dataBytes, 40);
  for (let i = 0; i < samples.length; i += 1) {
    const v = Math.max(-1, Math.min(1, samples[i]));
    buf.writeInt16LE(Math.round(v * 32767), 44 + i * 2);
  }
  return buf;
}

function whoosh(seconds = 0.5) {
  const n = Math.floor(SR * seconds);
  const out = new Float32Array(n);
  let low = 0;
  for (let i = 0; i < n; i += 1) {
    const t = i / n;
    const ruido = Math.random() * 2 - 1;
    low = low * 0.86 + ruido * 0.14;
    const env = Math.sin(Math.PI * t) ** 2;
    out[i] = low * env * 0.55;
  }
  return out;
}

function pop(seconds = 0.16) {
  const n = Math.floor(SR * seconds);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i += 1) {
    const t = i / SR;
    const f = 700 - 380 * (i / n);
    const env = Math.exp(-t * 26);
    out[i] = Math.sin(2 * Math.PI * f * t) * env * 0.6;
  }
  return out;
}

function ding(seconds = 0.65) {
  const n = Math.floor(SR * seconds);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i += 1) {
    const t = i / SR;
    const env = Math.exp(-t * 6);
    out[i] =
      (Math.sin(2 * Math.PI * 880 * t) * 0.45 +
        Math.sin(2 * Math.PI * 1320 * t) * 0.25) *
      env;
  }
  return out;
}

function zap(seconds = 0.28) {
  const n = Math.floor(SR * seconds);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i += 1) {
    const t = i / SR;
    const env = Math.exp(-t * 14);
    const f = 160 - 60 * (i / n);
    out[i] = Math.sign(Math.sin(2 * Math.PI * f * t)) * env * 0.3;
  }
  return out;
}

export function ensureSfx(root) {
  const dir = join(root, "public", "sfx");
  mkdirSync(dir, { recursive: true });
  const archivos = {
    "whoosh.wav": whoosh(),
    "pop.wav": pop(),
    "ding.wav": ding(),
    "zap.wav": zap(),
  };
  const creados = [];
  for (const [nombre, muestras] of Object.entries(archivos)) {
    const ruta = join(dir, nombre);
    if (!existsSync(ruta)) {
      writeFileSync(ruta, wav(muestras));
      creados.push(nombre);
    }
  }
  return creados;
}

if (process.argv[1] && process.argv[1].endsWith("ensure-sfx.mjs")) {
  const creados = ensureSfx(process.cwd());
  console.log(
    creados.length ? `SFX creados: ${creados.join(", ")}` : "SFX ya existían.",
  );
}
