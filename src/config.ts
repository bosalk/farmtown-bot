import "dotenv/config"

export type BotMode = "DRY_RUN" | "LIVE"

function num(name: string, def: number): number {
	const v = process.env[name]
	if (v === undefined || v === "") return def
	const n = Number(v)
	return Number.isFinite(n) ? n : def
}

function str(name: string, def = ""): string {
	return process.env[name] ?? def
}

export const config = {
	mode: str("BOT_MODE", "DRY_RUN").toUpperCase() as BotMode,

	game: {
		baseUrl: str("GAME_BASE_URL", "https://play.farmtown.online").replace(/\/$/, ""),
		origin: str("GAME_ORIGIN", "https://play.farmtown.online").replace(/\/$/, ""),
		apiBase: str("GAME_API_BASE").replace(/\/$/, ""),
	},

	solana: {
		rpcUrl: str("SOLANA_RPC_URL", "https://api.mainnet-beta.solana.com"),
		farmMint: str("FARM_MINT", "yMJPZbnhoHib3ib8n8PfiVcp9yauk1vnaGKLx7epump"),
	},

	walletKeys: str("WALLET_KEYS")
		.split(",")
		.map((k) => k.trim())
		.filter((k) => k.length > 0),

	// Token sesi hasil copy dari DevTools (GET /api/auth/session -> walletSessionToken).
	// Buat tes cepat DRY_RUN tanpa flow login otomatis. Expired ~30 menit.
	manualSessionToken: str("MANUAL_SESSION_TOKEN"),

	loop: {
		minMs: num("LOOP_MIN_MS", 45000),
		maxMs: num("LOOP_MAX_MS", 90000),
		walletStaggerMs: num("WALLET_STAGGER_MS", 15000),
	},

	kill: {
		maxConsecutiveErrors: num("KILL_MAX_CONSECUTIVE_ERRORS", 8),
	},

	discordWebhookUrl: str("DISCORD_WEBHOOK_URL"),
} as const

export const isLive = () => config.mode === "LIVE"

export function assertConfig(): void {
	if (!["DRY_RUN", "LIVE"].includes(config.mode)) {
		throw new Error(`BOT_MODE tidak valid: ${config.mode} (pakai DRY_RUN atau LIVE)`)
	}
	const hasWallet = config.walletKeys.length > 0
	const hasToken = config.manualSessionToken.length > 0
	if (!hasWallet && !hasToken) {
		throw new Error("Isi WALLET_KEYS (burner base58) ATAU MANUAL_SESSION_TOKEN buat tes DRY_RUN.")
	}
}
