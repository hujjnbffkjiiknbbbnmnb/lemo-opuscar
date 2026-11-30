# Drivedar · sorgenti
- `index.html` + `v3/` (j1..j11, s..s6, qr.js): l'app. `j11.js` = collegamento al server Supabase.
- `python3 build/build.py [cartella_sito]` crea ufficiale, prova, management; con la cartella del branch `drivedar-site` aggiorna anche le pagine online.
- Sito online: branch `drivedar-site` (GitHub Pages). Management in `m-69136f9e/`.
- Server: Supabase `https://tvcqtfargaazugnekxty.supabase.co` (chiave publishable, pubblica per natura). Schema e regole: `server/drivedar.sql`.
- Test: `tests/` (Postgres locale + server finto: `test_sql.js` verifica le regole RLS, `e2e.py` prova l'app in più telefoni).
- `vendor/supabase.js`: supabase-js 2.120.0 (licenza MIT).
