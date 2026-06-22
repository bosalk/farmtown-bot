# Recon — ngambil endpoint aksi gameplay

Bot tau *harus ngapain*, tapi belum tau *URL request* buat tiap aksi. File ini buat ngerekamnya otomatis.

## Cara pakai (sekali doang)

1. Buka game: <https://play.farmtown.online>
2. **F12** -> tab **Console**
3. Copy SELURUH isi `sniffer.js`, paste ke Console, **Enter**
   (kalau ada warning "paste", ketik `allow pasting` dulu lalu Enter)
4. **Main quest "First Harvest"** sampai kelar:
   `Buy Seeds -> Select Seed -> Hoe Land -> Plant Crop -> Harvest Crop -> Complete First Order`
5. Balik ke Console, ketik: `dumpFarm()`
6. Hasil otomatis ke-copy ke clipboard -> **paste ke chat**

## Yang direkam

Untuk tiap call ke `/api/...`: `method`, `url`, `reqBody`, `status`, `resBody` (dipotong 800 char).

## Aman?

Ya. Sniffer cuma **mbaca/nyatet** request yang game kamu kirim sendiri. Nggak ngirim, nggak ngubah, nggak nyimpen private key. Refresh halaman = sniffer hilang.

## Setelah dapet datanya

Endpoint aksi (buy/plant/harvest/order/pool) bakal diisi ke `ENDPOINTS` di `src/gameClient.ts`, terus tes `DRY_RUN` -> `LIVE`.
