// ===== Respons auth (dari recon) =====

export type SessionResponse = {
	ok: boolean
	authenticated: boolean
	walletVerified: boolean
	gameplayAllowed: boolean
	authUserId: string
	walletAddress: string
	walletSessionLastActiveAt: string
	walletSessionExpiresAt: string
	walletSessionToken: string // JWT 30 menit — dipakai buat auth gameplay
	profile: ProfilePlayer
	farm: FarmMeta
}

export type ProfileResponse = {
	ok: boolean
	authUserId: string
	profile: ProfilePlayer
}

export type MyFarmResponse = {
	ok: boolean
	player: ProfilePlayer
	farm: FarmMeta
}

export type ProfilePlayer = {
	id: string
	displayName: string
	legacyDevPlayerId: string | null
	walletAddress: string
	walletVerified: boolean
	walletSessionLastActiveAt?: string
	walletSessionExpiresAt?: string
	level: number
	xp: number
}

export type FarmMeta = {
	id: string
	ownerPlayerId: string
	name: string
	slug: string
	visibility: string
	createdAt: string
}

// ===== State gameplay (plots/gold/orders) =====
// TODO[recon]: endpoint belum ketemu. Sesuaikan field setelah dapet respons.
export type GameState = {
	gold: number
	farmPoints: number
	level: number
	xp: number
	energy?: number
	plots: Plot[]
	orders: Order[]
}

export type Plot = {
	id: string
	crop?: string
	readyAt?: number
	state: "empty" | "growing" | "ready" | "dead"
}

export type Order = {
	id: string
	requires: Record<string, number>
	rewardGold: number
	canComplete: boolean
}

export type Decision =
	| { action: "harvest"; plotId: string }
	| { action: "plant"; plotId: string; crop: string }
	| { action: "completeOrder"; orderId: string }
	| { action: "idle"; reason: string }
