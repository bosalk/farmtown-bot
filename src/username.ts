// Generator nama farmer acak — biar tiap wallet beda nama & nggak kebaca pola bot.
const ADJ = [
	"Sunny", "Green", "Happy", "Golden", "Lucky", "Rusty", "Cozy", "Wild", "Misty", "Dusty",
	"Silver", "Mellow", "Breezy", "Jolly", "Quiet", "Hidden", "Sleepy", "Bright", "Humble", "Wandering",
]
const NOUN = [
	"Acre", "Harvest", "Meadow", "Barn", "Sprout", "Pasture", "Orchard", "Furrow", "Maple", "Clover",
	"Willow", "Haystack", "Paddock", "Bramble", "Creek", "Hollow", "Thistle", "Pumpkin", "Barley", "Cedar",
]
const SUFFIX = ["Farmer", "Grower", "Planter", "Rancher", "Tiller", "Harvester", "Sower"]

function pick<T>(a: T[]): T {
	return a[Math.floor(Math.random() * a.length)]
}

/** Contoh: "SunnyClover482", "Meadow_Grower7", "Wild_Acre", "PumpkinBarley93". */
export function randomFarmerName(): string {
	const r = Math.random
	const styles: Array<() => string> = [
		() => `${pick(ADJ)}${pick(NOUN)}${10 + Math.floor(r() * 990)}`,
		() => `${pick(NOUN)}_${pick(SUFFIX)}${Math.floor(r() * 100)}`,
		() => `${pick(ADJ)}_${pick(NOUN)}`,
		() => `${pick(ADJ)}${pick(NOUN)}`,
		() => `${pick(NOUN)}${pick(NOUN)}${Math.floor(r() * 1000)}`,
	]
	return pick(styles)()
}
