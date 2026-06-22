# FarmBot v4 — click-bot FarmTown

Bot ringan buat auto-farming di [FarmTown](https://play.farmtown.online). Jalan **di dalam browser** (paste di DevTools Console). Bukan bot "pintar" — dia **merekam klik kamu lalu mengulanginya**.

## Kenapa pendekatannya "rekam-ulang"?

FarmTown itu game **canvas** dan engine-nya **nggak diekspos** ke `window`, plus gameplay-nya **nggak lewat API** (aksi panen/tanam nggak ngirim request jaringan). Jadi nggak ada "bot jadi" yang tinggal pakai — satu-satunya cara yang andal adalah **simulasi klik mouse** ke kanvas. Klik sintetis ini **terbukti kebaca game** (karakter gerak & manen sendiri saat replay).

## Cara pakai (5 langkah)

1. Buka game, login (verify wallet), tunggu farm kebuka.
2. Buka **DevTools → Console** (F12).
3. Paste isi [`farmbot.js`](./farmbot.js) → Enter. Muncul: `🤖 FarmBot v4 (full-cycle) siap`.
4. Rekam 1 putaran:
   - `fbRec("cycle")` → mulai rekam
   - main 1 putaran (panen / tanam / claim order). Tiap klik muncul `⏺️ [cycle] #N`.
   - `fbRecStop()` → simpan (cek **N klik > 0**!)
5. Jalanin:
   - `fbPlay("cycle")` → tes sekali
   - `fbLoop("cycle")` → loop terus | `fbStop()` → stop

## Semua perintah

| Perintah | Fungsi |
|---|---|
| `fbRec("nama")` | Mulai rekam rutin baru |
| `fbRecStop()` | Simpan rekaman |
| `fbPlay("nama")` | Putar 1x |
| `fbLoop("nama")` / `fbLoop(["a","b"])` | Loop terus (bisa chain) |
| `fbStop()` | Stop loop |
| `fbList()` | Lihat semua rutin |
| `fbDel("nama")` | Hapus rutin |

Loop bisa diatur jeda antar putaran: `fbLoop("cycle", { minGap: 3000, maxGap: 6000 })` (ms).

## Catatan & batasan

- Rekaman disimpan di `localStorage` (key `farmbot_lib_v4`) → **aman walau reload**.
- Script-nya sendiri **hilang tiap reload** → tinggal paste lagi (rekaman tetap ada).
- Replay itu **"buta"**: kalau kamera/layout geser, seeds habis, atau crop belum tumbuh, bisa **salah klik**. Jangan resize/geser window pas loop jalan.
- Sesi wallet putus ~30 menit → re-verify di Phantom, lalu paste script lagi.
- Beda crop = beda alat (HOE / AXE / PICKAXE). Rekam 1 rutin per crop (mis. `fbRec("carrot")`, `fbRec("pumpkin")`) lalu `fbLoop(["carrot","pumpkin"])`.

## ⚠️ Penting (jujur)

- **Klaim token belum live.** Reward/airdrop masih spekulatif — Farm Points cuma penanda eligibility ke depan. Jangan over-invest.
- **Stars beli pakai duit beneran.** Hati-hati.
- **Anti multi-account**: pakai nama random + jeda/jitter; jangan self-friend wallet sendiri (risiko sybil/ban).
- **Phishing**: jangan connect wallet utama / private key ke link DM atau domain mirip. Pakai burner wallet.

## Status

Proof-of-concept yang **terbukti jalan** (record → replay berhasil, karakter manen sendiri). Belum ada "smarts" (deteksi crop siap, auto-beli-bibit, auto-relogin) — itu pengembangan berikutnya.
