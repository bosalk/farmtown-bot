import { config } from "./config.js"
import { bestCrop } from "./crops.js"
import type { GameState, Decision } from "./types.js"

/**
 * Alur otomatis:
 *  1. Panen plot yang siap
 *  2. Selesaikan order yang bisa
 *  3. Beli bibit paling efisien + tanam plot kosong
 *     - Level < target -> optimize XP (cepet naik level)
 *     - Level >= target -> optimize Gold
 *  4. Earning: kalau Level >= target & Pool aktif -> sacrifice ke Farmer's Pool
 */
export function decide(state: GameState): Decision[] {
	const decisions: Decision[] = []

	// 1. Harvest
	for (const plot of state.plots) {
		if (plot.state === "ready") decisions.push({ action: "harvest", plotId: plot.id })
	}

	// 2. Orders
	for (const order of state.orders) {
		if (order.canComplete) decisions.push({ action: "completeOrder", orderId: order.id })
	}

	// 3. Beli + tanam plot kosong
	const belowTarget = state.level < config.target.level
	const goal: "xp" | "gold" = belowTarget ? "xp" : "gold"
	const empty = state.plots.filter((p) => p.state === "empty")
	if (empty.length > 0) {
		const crop = bestCrop(state.level, state.gold, goal)
		if (!crop) {
			decisions.push({ action: "idle", reason: `Gold ${state.gold} belum cukup beli bibit` })
		} else {
			const qty = Math.min(empty.length, Math.floor(state.gold / crop.cost))
			if (qty > 0) {
				decisions.push({ action: "buySeeds", crop: crop.id, qty })
				for (let i = 0; i < qty; i++) decisions.push({ action: "plant", plotId: empty[i].id, crop: crop.id })
			} else {
				decisions.push({ action: "idle", reason: `nunggu Gold buat ${crop.name} (butuh ${crop.cost}, punya ${state.gold})` })
			}
		}
	}

	// 4. Earning / grind status
	if (!belowTarget && config.pool.enabled && state.pool?.open) {
		const sac = planPoolSacrifice(state)
		if (sac) decisions.push(sac)
	} else if (belowTarget) {
		decisions.push({ action: "grind", reason: `kejar Level ${config.target.level} (sekarang ${state.level})` })
	}

	if (decisions.length === 0) decisions.push({ action: "idle", reason: "semua plot lagi tumbuh" })
	return decisions
}

/** Konservatif: Gold dulu (maks X%), lalu Farm Points di atas buffer. JANGAN auto-bakar Level. */
function planPoolSacrifice(state: GameState): Decision | null {
	const maxGold = Math.floor((state.gold * config.pool.maxGoldSacrificePct) / 100)
	if (maxGold > 0) return { action: "sacrificePool", resource: "gold", amount: maxGold }
	const fp = state.farmPoints - config.pool.farmPointsBuffer
	if (fp > 0) return { action: "sacrificePool", resource: "farmPoints", amount: fp }
	return null
}
