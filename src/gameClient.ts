import { config, isLive } from "./config.js"
import { log } from "./logger.js"
import { randomFarmerName } from "./username.js"
import type { Wallet } from "./wallet.js"
import type { GameState, Plot, Order, MyFarmResponse, SessionResponse, PoolInfo } from "./types.js"

/** Endpoint FarmTown (base = https://play.farmtown.online). */
export const ENDPOINTS = {
	// --- udah ketemu ---
	status: "/api/status",
	gameTime: "/api/game/time",
	session: "/api/auth/session",
	profile: "/api/auth/profile",
	myFarm: "/api/farms/my",
	starsBalance: "/api/token/stars/balance",
	starsBundles: "/api/token/stars/bundles",
	starsLedger: "/api/token/stars/ledger",
	starsPaymentConfig: "/api/token/stars/payment-config",

	// --- TODO[recon]: login otomatis (Connect Wallet) ---
	authNonce: "", // mis. "/api/auth/nonce"
	authVerify: "", // mis. "/api/auth/verify"
	createFarm: "", // signup: set farmer name + bikin farm

	// --- TODO[recon]: state + aksi gameplay (liat tombol Farm Menu) ---
	farmState: "", // gold/plots/orders — mis. "/api/farms/{id}" / WebSocket
	storeBuySeed: "", // tombol Store -> beli bibit
	plant: "",
	harvest: "",
	orders: "", // tombol Orders
	completeOrder: "",

	// --- TODO[recon]: Farmer's Pool (tombol "Farmer's Pool", AKTIF sekarang) ---
	poolInfo: "",
	poolSacrifice: "",
} as const

export class GameClient {
	private token: string | null = null
	private cookie: string | null = null
	private readonly base: string
	readonly farmerName: string

	farmId: string | null = null
	slug: string | null = null
	sessionExpiresAt: number | null = null

	constructor(private readonly wallet: Wallet) {
		this.base = config.game.apiBase || config.game.baseUrl
		this.farmerName = randomFarmerName()
		if (config.manualSessionToken) this.token = config.manualSessionToken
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

	// ===== LOGIN / SESI =====
	async login(): Promise<void> {
		if (this.token) {
			await this.refreshSession()
			return
		}
		await this.autoLogin()
	}

	/** TODO[recon]: Connect Wallet headless (nonce -> sign -> verify). */
	private async autoLogin(): Promise<void> {
		if (!ENDPOINTS.authNonce || !ENDPOINTS.authVerify) {
			throw new Error("autoLogin belum bisa — set MANUAL_SESSION_TOKEN, atau kasih request nonce+verify dari DevTools")
		}
		const { message } = await this.req<{ message: string }>("POST", ENDPOINTS.authNonce, { address: this.wallet.publicKey })
		const signature = this.wallet.signMessage(message)
		const v = await this.req<{ walletSessionToken?: string }>("POST", ENDPOINTS.authVerify, {
			address: this.wallet.publicKey,
			signature,
			displayName: this.farmerName,
		})
		if (v.walletSessionToken) this.token = v.walletSessionToken
		await this.refreshSession()
	}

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

	async loadMyFarm(): Promise<MyFarmResponse> {
		const r = await this.req<MyFarmResponse>("GET", ENDPOINTS.myFarm)
		this.farmId = r.farm?.id ?? this.farmId
		this.slug = r.farm?.slug ?? this.slug
		return r
	}

	async getPoolInfo(): Promise<PoolInfo | null> {
		if (!ENDPOINTS.poolInfo) return null
		try {
			return await this.req<PoolInfo>("GET", ENDPOINTS.poolInfo)
		} catch (e) {
			log.warn(this.wallet.label, "getPoolInfo gagal", { err: String(e) })
			return null
		}
	}

	// ===== STATE ===== TODO[recon]: ganti ke endpoint plots/gold beneran.
	async getState(): Promise<GameState> {
		const f = await this.loadMyFarm()
		const pool = await this.getPoolInfo()
		return {
			gold: 0, // TODO[recon]
			farmPoints: 0, // TODO[recon]
			level: f.player?.level ?? 0,
			xp: f.player?.xp ?? 0,
			plots: [], // TODO[recon]
			orders: [], // TODO[recon]
			pool,
		}
	}

	// ===== AKSI ===== DRY_RUN: log doang | LIVE: kirim (butuh endpoint recon)
	async buySeeds(crop: string, qty: number): Promise<void> {
		if (!isLive()) return log.info(this.wallet.label, `[DRY_RUN] would BUY ${qty}x ${crop} seed`)
		if (!ENDPOINTS.storeBuySeed) throw new Error("buySeeds() LIVE belum diisi — butuh endpoint Store dari recon")
		await this.req("POST", ENDPOINTS.storeBuySeed, { crop, qty })
	}

	async plant(plot: Plot, crop: string): Promise<void> {
		if (!isLive()) return log.info(this.wallet.label, `[DRY_RUN] would PLANT ${crop} di plot ${plot.id}`)
		if (!ENDPOINTS.plant) throw new Error("plant() LIVE belum diisi — butuh endpoint dari recon")
		await this.req("POST", ENDPOINTS.plant, { plotId: plot.id, crop })
	}

	async harvest(plot: Plot): Promise<void> {
		if (!isLive()) return log.info(this.wallet.label, `[DRY_RUN] would HARVEST plot ${plot.id}`)
		if (!ENDPOINTS.harvest) throw new Error("harvest() LIVE belum diisi — butuh endpoint dari recon")
		await this.req("POST", ENDPOINTS.harvest, { plotId: plot.id })
	}

	async completeOrder(order: Order): Promise<void> {
		if (!isLive()) return log.info(this.wallet.label, `[DRY_RUN] would COMPLETE order ${order.id} (+${order.rewardGold} gold)`)
		if (!ENDPOINTS.completeOrder) throw new Error("completeOrder() LIVE belum diisi — butuh endpoint dari recon")
		await this.req("POST", ENDPOINTS.completeOrder, { orderId: order.id })
	}

	async sacrificeToPool(resource: "gold" | "farmPoints" | "level", amount: number): Promise<void> {
		if (!isLive()) return log.info(this.wallet.label, `[DRY_RUN] would SACRIFICE ${amount} ${resource} -> Pool claim power`)
		if (!ENDPOINTS.poolSacrifice) throw new Error("sacrificeToPool() LIVE belum diisi — butuh endpoint Pool dari recon")
		await this.req("POST", ENDPOINTS.poolSacrifice, { resource, amount })
	}
}
