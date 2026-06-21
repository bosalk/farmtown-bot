import { config, isLive } from "./config.js"
import { log } from "./logger.js"
import type { Wallet } from "./wallet.js"
import type { GameState, Plot, Order, MyFarmResponse, SessionResponse } from "./types.js"

/**
 * Endpoint FarmTown yang udah ketemu dari recon.
 * Base = https://play.farmtown.online
 */
export const ENDPOINTS = {
	status: "/api/status",
	session: "/api/auth/session", // GET -> { walletSessionToken, expiresAt, ... }  (keep-alive)
	profile: "/api/auth/profile",
	myFarm: "/api/farms/my", // GET -> { player, farm }  (BUKAN gold/plots)
	// TODO[recon]: state gameplay (gold/plots/orders) + plant/harvest/order — belum ketemu
} as const

export class GameClient {
	private token: string | null = null
	private cookie: string | null = null
	private readonly base: string

	farmId: string | null = null
	slug: string | null = null
	sessionExpiresAt: number | null = null

	constructor(private readonly wallet: Wallet) {
		this.base = config.game.apiBase || config.game.baseUrl
		// Jalur tes cepat: token manual hasil copy dari DevTools (buat DRY_RUN).
		if (config.manualSessionToken) this.token = config.manualSessionToken
	}

	/** Perlu refresh kalau sisa < 5 menit. */
	sessionNeedsRefresh(): boolean {
		if (this.sessionExpiresAt === null) return true
		return Date.now() > this.sessionExpiresAt - 5 * 60_000
	}

	private headers(extra: Record<string, string> = {}): Record<string, string> {
		return {
			"content-type": "application/json",
			accept: "application/json",
			origin: config.game.origin,
			referer: config.game.origin + "/",
			...(this.token ? { authorization: `Bearer ${this.token}` } : {}),
			...(this.cookie ? { cookie: this.cookie } : {}),
			...extra,
		}
	}

	private async req<T>(method: string, path: string, body?: unknown): Promise<T> {
		const url = path.startsWith("http") ? path : `${this.base}${path}`
		const res = await fetch(url, {
			method,
			headers: this.headers(),
			...(body !== undefined ? { body: JSON.stringify(body) } : {}),
		})
		if (!res.ok) {
			const text = await res.text().catch(() => "")
			throw new Error(`${method} ${path} -> HTTP ${res.status} ${text.slice(0, 200)}`)
		}
		return (await res.json()) as T
	}

	// ============================================================
	// LOGIN / SESI
	// ============================================================
	async login(): Promise<void> {
		if (this.token) {
			// Udah ada token (manual / dari sesi sebelumnya) -> validasi + refresh
			await this.refreshSession()
			return
		}
		// TODO[recon]: flow Connect Wallet headless (nonce -> sign -> verify -> cookie/token).
		// Butuh request login dari DevTools buat ngisi ini.
		throw new Error("login() belum bisa otomatis — set MANUAL_SESSION_TOKEN di .env, atau kasih request Connect Wallet dari DevTools")
	}

	/** Hit /api/auth/session: ambil walletSessionToken + perpanjang sesi (keep-alive). */
	async refreshSession(): Promise<SessionResponse> {
		const s = await this.req<SessionResponse>("GET", ENDPOINTS.session)
		if (!s.authenticated || !s.gameplayAllowed) {
			throw new Error(`sesi nggak valid (authenticated=${s.authenticated}, gameplayAllowed=${s.gameplayAllowed})`)
		}
		if (s.walletSessionToken) this.token = s.walletSessionToken
		this.sessionExpiresAt = s.walletSessionExpiresAt ? Date.parse(s.walletSessionExpiresAt) : null
		this.farmId = s.farm?.id ?? this.farmId
		this.slug = s.farm?.slug ?? this.slug
		return s
	}

	/** Identitas + meta farm. */
	async loadMyFarm(): Promise<MyFarmResponse> {
		const r = await this.req<MyFarmResponse>("GET", ENDPOINTS.myFarm)
		this.farmId = r.farm?.id ?? this.farmId
		this.slug = r.farm?.slug ?? this.slug
		return r
	}

	// ============================================================
	// STATE GAMEPLAY (gold/plots/orders) — read-only (DRY_RUN)
	// SEMENTARA: pakai data dari /api/farms/my (level/xp) sampai endpoint grid ketemu.
	// TODO[recon]: ganti ke endpoint plots/gold beneran + mapping field-nya.
	// ============================================================
	async getState(): Promise<GameState> {
		const f = await this.loadMyFarm()
		return {
			gold: 0, // TODO[recon]
			farmPoints: 0, // TODO[recon]
			level: f.player?.level ?? 0,
			xp: f.player?.xp ?? 0,
			plots: [], // TODO[recon]
			orders: [], // TODO[recon]
		}
	}

	// ============================================================
	// AKSI MUTASI — DRY_RUN: log | LIVE: kirim (butuh endpoint recon)
	// ============================================================
	async harvest(plot: Plot): Promise<void> {
		if (!isLive()) return log.info(this.wallet.label, `[DRY_RUN] would HARVEST plot ${plot.id}`)
		throw new Error("harvest() LIVE belum diisi — butuh endpoint dari recon")
	}

	async plant(plot: Plot, crop: string): Promise<void> {
		if (!isLive()) return log.info(this.wallet.label, `[DRY_RUN] would PLANT ${crop} di plot ${plot.id}`)
		throw new Error("plant() LIVE belum diisi — butuh endpoint dari recon")
	}

	async completeOrder(order: Order): Promise<void> {
		if (!isLive()) return log.info(this.wallet.label, `[DRY_RUN] would COMPLETE order ${order.id} (+${order.rewardGold} gold)`)
		throw new Error("completeOrder() LIVE belum diisi — butuh endpoint dari recon")
	}
}
