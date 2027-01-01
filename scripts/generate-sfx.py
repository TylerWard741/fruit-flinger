"""One-off generator for this project's 3 basic sound effects (Story #19).

Synthesizes short, simple effects (sine tones with an envelope, plus a little white noise for
texture) and writes them out as real 16-bit PCM WAV files under public/audio/. This is a
content-generation step, run by hand when the sounds need to be (re)created — nothing here runs at
game runtime; the committed .wav files are the actual assets, loaded like any other audio file via
Phaser's loader. See docs/specs/011-sound-effects.md's Decision log for why these are synthesized
offline into real files rather than sourced from a third-party library.

Usage: python scripts/generate-sfx.py
"""

import math
import random
import struct
import wave
from pathlib import Path

SAMPLE_RATE = 44100
OUT_DIR = Path(__file__).resolve().parent.parent / "public" / "audio"


def write_wav(path: Path, samples: list[float]) -> None:
    frames = bytearray()
    for s in samples:
        clamped = max(-1.0, min(1.0, s))
        frames += struct.pack("<h", int(clamped * 32767))
    with wave.open(str(path), "wb") as f:
        f.setnchannels(1)
        f.setsampwidth(2)
        f.setframerate(SAMPLE_RATE)
        f.writeframes(bytes(frames))


def envelope(n: int, attack: int, release: int) -> list[float]:
    env = [1.0] * n
    for i in range(min(attack, n)):
        env[i] = i / attack
    for i in range(min(release, n)):
        env[n - 1 - i] = i / release
    return env


def sine_tone(duration_s: float, freq_start: float, freq_end: float, amplitude: float) -> list[float]:
    n = int(SAMPLE_RATE * duration_s)
    out = []
    phase = 0.0
    for i in range(n):
        t = i / n
        freq = freq_start + (freq_end - freq_start) * t
        phase += 2 * math.pi * freq / SAMPLE_RATE
        out.append(amplitude * math.sin(phase))
    return out


def noise_burst(duration_s: float, amplitude: float) -> list[float]:
    n = int(SAMPLE_RATE * duration_s)
    return [amplitude * random.uniform(-1, 1) for _ in range(n)]


def mix(*layers: list[float]) -> list[float]:
    n = max(len(layer) for layer in layers)
    out = [0.0] * n
    for layer in layers:
        for i, v in enumerate(layer):
            out[i] += v
    return out


def apply_envelope(samples: list[float], attack_s: float, release_s: float) -> list[float]:
    attack = int(SAMPLE_RATE * attack_s)
    release = int(SAMPLE_RATE * release_s)
    env = envelope(len(samples), attack, release)
    return [s * e for s, e in zip(samples, env)]


def make_launch() -> list[float]:
    # A quick upward sweep — reads as a stretchy "twang" release.
    tone = sine_tone(0.18, 260, 760, 0.5)
    return apply_envelope(tone, 0.01, 0.12)


def make_impact() -> list[float]:
    # A short low thud: a low sine burst plus a touch of noise for texture.
    thud = sine_tone(0.1, 160, 90, 0.6)
    texture = noise_burst(0.06, 0.15)
    return apply_envelope(mix(thud, texture), 0.003, 0.09)


def make_destroy() -> list[float]:
    # A brighter crack/pop, distinct from the impact thud: higher pitch, faster decay, more noise.
    pop = sine_tone(0.09, 700, 300, 0.45)
    crackle = noise_burst(0.12, 0.35)
    return apply_envelope(mix(pop, crackle), 0.002, 0.1)


def main() -> None:
    random.seed(7)  # deterministic output across regenerations
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    write_wav(OUT_DIR / "launch.wav", make_launch())
    write_wav(OUT_DIR / "impact.wav", make_impact())
    write_wav(OUT_DIR / "destroy.wav", make_destroy())
    print(f"Wrote launch.wav, impact.wav, destroy.wav to {OUT_DIR}")


if __name__ == "__main__":
    main()
