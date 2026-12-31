# Radha Naam — Devotional Audio Assets Manifest

Place **original or properly licensed** short devotional voice recordings in this directory using the exact filenames below. Do **not** commit copyrighted recordings without permission.

| Mantra ID | Label | Devanagari | Expected Filename | Recommended Format |
|---|---|---|---|---|
| `radha-radha` | Radha Radha | राधा राधा | `radha-radha.mp3` (or `.m4a` / `.wav`) | Mono, 44.1 kHz, 128 kbps, 0.5–1.2s, trimmed silence |
| `shri-krishna` | Shri Krishna | श्री कृष्ण | `shri-krishna.mp3` (or `.m4a` / `.wav`) | Mono, 44.1 kHz, 128 kbps, 0.5–1.2s, trimmed silence |
| `sita-ram` | Sita Ram | सीता राम | `sita-ram.mp3` (or `.m4a` / `.wav`) | Mono, 44.1 kHz, 128 kbps, 0.5–1.2s, trimmed silence |
| `hare-krishna` | Hare Krishna | हरे कृष्ण | `hare-krishna.mp3` (or `.m4a` / `.wav`) | Mono, 44.1 kHz, 128 kbps, 0.5–1.2s, trimmed silence |
| `om-namah-shivaya` | Om Namah Shivaya | ॐ नमः शिवाय | `om-namah-shivaya.mp3` (or `.m4a` / `.wav`) | Mono, 44.1 kHz, 128 kbps, 0.5–1.2s, trimmed silence |

## Recording & Encoding Guidelines
- Trim leading silence tightly (`< 10 ms`) so tap-to-audible onset is instant.
- Normalize peak level consistently (e.g., `-1 dBTP` / `-16 LUFS`).
- Keep clips concise so rapid tapping sounds crisp and devotional.
- Once the files are placed here, uncomment the matching `require(...)` entries in `mobile/src/services/naamAudioManifest.ts`.
