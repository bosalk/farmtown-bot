// Data ekonomi crop dari Store (hasil recon screenshot). Regular Seeds.
// growSec = lama tumbuh (detik), gold = hasil gold saat panen, xp = xp saat panen.
// TODO[recon]: pastiin "id" sama persis kayak yang dipake server pas beli/tanam.

export type CropDef = {
	id: string
	name: string
	cost: number
	growSec: number
	gold: number
	xp: number
	unlockLevel: number
}

export const CROPS: CropDef[] = [
	{ id: "potato", name: "Potato", cost: 5, growSec: 45, gold: 6, xp: 1, unlockLevel: 1 },
	{ id: "carrot", name: "Carrot", cost: 20, growSec: 120, gold: 40, xp: 4, unlockLevel: 1 },
	{ id: "corn", name: "Corn", cost: 45, growSec: 300, gold: 95, xp: 6, unlockLevel: 1 },
	{ id: "tomato", name: "Tomato", cost: 90, growSec: 300, gold: 200, xp: 14, unlockLevel: 5 },
	{ id: "onion", name: "Onion", cost: 140, growSec: 720, gold: 330, xp: 22, unlockLevel: 5 },
	{ id: "wheat", name: "Wheat", cost: 220, growSec: 900, gold: 560, xp: 32, unlockLevel: 5 },
]

export const netGold = (c: CropDef) => c.gold - c.cost
export const goldPerSec = (c: CropDef) => netGold(c) / c.growSec
export const xpPerSec = (c: CropDef) => c.xp / c.growSec

export function available(level: number): CropDef[] {
	return CROPS.filter((c) => c.unlockLevel <= level)
}

/**
 * Pilih crop paling efisien yang KEBELI sekarang.
 * goal "xp" = cepet naik level (early game), goal "gold" = numpuk Gold.
 */
export function bestCrop(level: number, gold: number, goal: "xp" | "gold"): CropDef | null {
	const affordable = available(level).filter((c) => c.cost <= gold)
	if (!affordable.length) return null
	const score = goal === "xp" ? xpPerSec : goldPerSec
	return [...affordable].sort((a, b) => score(b) - score(a))[0]
}
