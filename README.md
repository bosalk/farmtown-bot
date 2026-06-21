# FarmTown Auto-Farming Bot

Bot auto-run untuk game **FarmTown** ($FARM, Solana). Web2 + wallet, jadi bot = automation API client.

> Status: **scaffold Fase 0–1**. Auth/session udah ke-wire; endpoint gameplay (plots/gold) masih perlu recon.

## Mode
- **DRY_RUN** (default): login + baca state + log keputusan. NGGAK ngirim aksi. Aman buat ngetes.
- **LIVE**: beneran eksekusi plant/harvest/order.

## Setup
```bash
npm install
cp .env.example .env
# edit .env: isi MANUAL_SESSION_TOKEN (tes cepat) atau WALLET_KEYS (burner)
npm run start
```
Butuh **Node 20+**.

## Tes cepat DRY_RUN (pakai token sesi)
1. Di game: DevTools → Network → buka `GET /api/auth/session` → copy nilai `walletSessionToken`.
2. Tempel ke `.env`: `MANUAL_SESSION_TOKEN=eyJ2Ijox...`
3. `npm run start` → bot validasi sesi, tarik `/api/farms/my`, log level/xp, keep-alive.
4. ⚠️ Token expired ~30 menit, jadi cuma buat tes.

## Auth model (hasil recon)
- `GET /api/auth/session` → kasih `walletSessionToken` (JWT 30 menit) + refresh sesi (keep-alive).
- Request gameplay pakai `Authorization: Bearer <walletSessionToken>`.
- Login otomatis (Connect Wallet headless) masih `TODO[recon]`.

## Yang masih perlu recon
1. **Endpoint state gameplay** (gold/plots/orders) — `/api/farms/my` cuma kasih meta.
2. **Plant / Harvest / Complete order** — endpoint + payload.
3. **Flow Connect Wallet** — biar bot login sendiri tanpa copy token.

Isi hasil recon ke `TODO[recon]` di `src/gameClient.ts`.

## Struktur
```
src/
  config.ts      # env & mode
  wallet.ts      # load keypair + sign message login
  gameClient.ts  # API client (TODO[recon] di sini)
  types.ts       # bentuk respons + state game
  strategy.ts    # logika keputusan (harvest > order > plant)
  bot.ts         # loop per wallet + kill switch
  index.ts       # entry, multi-wallet stagger
  logger.ts      # log ke console + logs/bot.jsonl
  discord.ts     # alert webhook
```

## Catatan
- Pakai **burner wallet** modal kecil, jangan wallet utama.
- Multi-wallet: kasih jeda (stagger + jitter) biar nggak kebaca pola sybil. Game ada "wallet verified" + "duplicate actions rejected".
- Mulai **DRY_RUN** dulu, verifikasi log bener, baru pindah LIVE.
