import { config, assertConfig } from "./config.js"
import { log } from "./logger.js"
import { alert } from "./discord.js"
import { loadWallet } from "./wallet.js"
import { runWallet } from "./bot.js"

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

async function main() {
	assertConfig()
	const wallets = config.walletKeys.map((k, i) => loadWallet(k, i))
	log.info("main", `FarmTown bot start | mode=${config.mode} | wallets=${wallets.length}`)
	await alert("Bot start", `mode=${config.mode}, wallets=${wallets.length}`)

	// Jalankan tiap wallet paralel, tapi di-stagger biar nggak barengan
	const runners: Promise<void>[] = []
	for (const w of wallets) {
		runners.push(runWallet(w))
		await sleep(config.loop.walletStaggerMs)
	}
	await Promise.all(runners)
}

main().catch((e) => {
	log.error("main", "fatal", { err: String(e) })
	process.exit(1)
})
