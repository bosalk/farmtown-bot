export type SessionResponse = {
	ok: boolean
	authenticated: boolean
	walletVerified: boolean
	gameplayAllowed: boolean
	authUserId: string
	walletAddress: string
	walletSessionLastActiveAt: string
	walletSessionExpiresAt: string
	walletSessionToken: string
	profile: ProfilePlayer
	farm: FarmMeta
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

// ===== State gameplay ===== TODO[recon]: sesuaikan field setelah dapet respons.
export type GameState = {
	gold: number
	farmPoints: number
	level: number
	xp: number
	stars?: number
	seeds?: number
	land?: number
	plots: Plot[]
	orders: Order[]
	pool?: PoolInfo | null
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

export type PoolInfo = {
	open: boolean
	unlockLevel: number
	rates?: { goldPerPower?: number; farmPointsPerPower?: number; levelPerPower?: number }
	myClaimPower?: number
	totalClaimPower?: number
}

export type Decision =
	| { action: "buySeeds"; crop: string; qty: number }
	| { action: "plant"; plotId: string; crop: string }
	| { action: "harvest"; plotId: string }
	| { action: "completeOrder"; orderId: string }
	| { action: "sacrificePool"; resource: "gold" | "farmPoints" | "level"; amount: number }
	| { action: "grind"; reason: string }
	| { action: "idle"; reason: string }
