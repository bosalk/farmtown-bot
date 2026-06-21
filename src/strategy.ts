import type { GameState, Decision } from "./types.js"

/**
 * Strategi sederhana (Fase awal):
 * 1. Panen semua plot yang siap
 * 2. Selesaikan order yang bisa diselesaikan
 * 3. Tanam ulang plot kosong
 *
 * Nanti dikembangin: pilih crop paling NET-efisien, manajemen Gold, dll.
 */
export function decide(state: GameState): Decision[] {
	const decisions: Decision[] = []

	// 1. Harvest yang udah siap
	for (const plot of state.plots) {
		if (plot.state === "ready") decisions.push({ action: "harvest", plotId: plot.id })
	}

	// 2. Complete order yang bisa
	for (const order of state.orders) {
		if (order.canComplete) decisions.push({ action: "completeOrder", orderId: order.id })
	}

	// 3. Plant plot kosong (crop default; nanti dipilih cerdas)
	const DEFAULT_CROP = "wheat"
	for (const plot of state.plots) {
		if (plot.state === "empty") decisions.push({ action: "plant", plotId: plot.id, crop: DEFAULT_CROP })
	}

	if (decisions.length === 0) decisions.push({ action: "idle", reason: "nggak ada aksi (semua growing)" })
	return decisions
}
