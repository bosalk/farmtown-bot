import { config } from "./config.js"
import { log } from "./logger.js"

export async function alert(title: string, description: string, color = 0x57f287): Promise<void> {
	if (!config.discordWebhookUrl) {
		log.debug("discord", "webhook kosong, skip alert", { title })
		return
	}
	try {
		await fetch(config.discordWebhookUrl, {
			method: "POST",
			headers: { "content-type": "application/json" },
			body: JSON.stringify({
				embeds: [
					{
						title: `\uD83C\uDF3E ${title}`,
						description,
						color,
						timestamp: new Date().toISOString(),
					},
				],
			}),
		})
	} catch (e) {
		log.warn("discord", "gagal kirim alert", { err: String(e) })
	}
}
