# Character Modules (`src/characters/`)

Struktur kode karakter 3-sheet 8-arah terorganisir menjadi tiga subfolder utama yang rapi:

```text
src/characters/
├── index.ts                  # Barrel runtime & utilitas bebas engine
├── shared/                   # Mesin pemotong, chroma-key, animator & runtime berbasis manifest
├── manifest/                 # Manifest JSON hasil konversi batch (`digimonManifest.json`)
└── roster/                   # 31 modul karakter manual + `registry.ts` terpusat
```

Sementara itu, seluruh gambar sumber mentah (JPEG/PNG belum terkonversi + `ListName.MD`) berada di luar `src/` pada `2D_Porto/raw_assets/Update/` agar direktori sumber tetap bersih.

## Alur Kerja CLI Aset
- `npm run assets:audit` — cek status folder di `raw_assets/Update/`, PNG usang, dan duplikat SHA-256.
- `npm run assets:convert -- --all` — konversi folder 3-sheet baru ke `public/assets/characters/<id>/*.webp` dan perbarui `manifest/digimonManifest.json`.
- `npm run assets:clean -- --apply` — bersihkan PNG lama/duplikat/yatim secara aman.
