import { appendFileSync, mkdirSync } from "node:fs"
import { dirname } from "node:path"

const LOG_FILE = "./logs/bot.jsonl"

try {
	mkdirSync(dirname(LOG_FILE), { recursive: true })
} catch {}

export type LogLevel = "debug" | "info" | "warn" | "error"

function write(level: LogLevel, scope: string, msg: string, data?: unknown) {
	const entry = {
		ts: new Date().toISOString(),
		level,
		scope,
		msg,
		...(data !== undefined ? { data } : {}),
	}
	const line = JSON.stringify(entry)
	const color =
		level === "error" ? "\x1b[31m" : level === "warn" ? "\x1b[33m" : level === "info" ? "\x1b[36m" : "\x1b[90m"
	console.log(`${color}[${entry.ts}] ${level.toUpperCase()} (${scope}) ${msg}\x1b[0m${data !== undefined ? " " + JSON.stringify(data) : ""}`)
	try {
		appendFileSync(LOG_FILE, line + "\n")
	} catch {}
}

export const log = {
	debug: (scope: string, msg: string, data?: unknown) => write("debug", scope, msg, data),
	info: (scope: string, msg: string, data?: unknown) => write("info", scope, msg, data),
	warn: (scope: string, msg: string, data?: unknown) => write("warn", scope, msg, data),
	error: (scope: string, msg: string, data?: unknown) => write("error", scope, msg, data),
}
