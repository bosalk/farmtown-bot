import { config } from "./config.js"
import { log } from "./logger.js"
import { alert } from "./discord.js"
import { GameClient } from "./gameClient.js"
import { decide } from "./strategy.js"
import type { Wallet } from "./wallet.js"
import type { GameState, Plot, Order } from "./types.js"

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))
const jitter = () => config.loop.minMs + Math.random() * (config.loop.maxMs - config.loop.minMs)

export async function runWallet(wallet: Wallet): Promise<void> {
	const client = new GameClient(wallet)
	let consecutiveErrors = 0
	let loggedIn = false

	log.info(wallet.label, `start (mode=${config.mode}, farmer=${client.farmerName})`)

	while (true) {
		try {
			if (!loggedIn) {
				await client.login()
				loggedIn = true
				log.info(wallet.label, "login OK", { farmerName: client.farmerName })
			}

			const state: GameState = await client.getState()
			log.info(wallet.label, "state", {
				gold: state.gold,
				level: state.level,
				xp: state.xp,
				plots: state.plots.length,
				ready: state.plots.filter((p: Plot) => p.state === "ready").length,
				empty: state.plots.filter((p: Plot) => p.state === "empty").length,
				orders: state.orders.filter((o: Order) => o.canComplete).length,
				poolOpen: state.pool?.open ?? null,
			})

			for (const d of decide(state)) {
				switch (d.action) {
					case "buySeeds":
						await client.buySeeds(d.crop, d.qty)
						break
					case "plant": {
						const plot = state.plots.find((p) => p.id === d.plotId)!
						await client.plant(plot, d.crop)
						break
					}
					case "harvest": {
						const plot = state.plots.find((p) => p.id === d.plotId)!
						await client.harvest(plot)
						break
					}
					case "completeOrder": {
						const order = state.orders.find((o) => o.id === d.orderId)!
						await client.completeOrder(order)
						break
					}
					case "sacrificePool":
						await client.sacrificeToPool(d.resource, d.amount)
						break
					case "grind":
						log.debug(wallet.label, `grind: ${d.reason}`)
						break
					case "idle":
						log.debug(wallet.label, `idle: ${d.reason}`)
						break
				}
				await sleep(800 + Math.random() * 1500)
			}

			consecutiveErrors = 0
		} catch (e) {
			consecutiveErrors++
			loggedIn = false
			log.error(wallet.label, `error #${consecutiveErrors}`, { err: String(e) })
			if (consecutiveErrors >= config.kill.maxConsecutiveErrors) {
				await alert("KILL SWITCH", `${wallet.label} disabled: ${consecutiveErrors} error berturut.\n${String(e)}`, 0xed4245)
				log.error(wallet.label, "KILL SWITCH — stop loop wallet ini")
				return
			}
		}

		await sleep(jitter())
	}
}
