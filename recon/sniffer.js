// ============================================================================
// FarmTown RECON SNIFFER
// Tempel SELURUH file ini ke DevTools Console di https://play.farmtown.online
// (F12 -> tab Console -> paste -> Enter). Lalu MAIN quest "First Harvest":
//   Buy Seeds -> Select Seed -> Hoe Land -> Plant Crop -> Harvest -> Complete Order
// Selesai main, ketik:  dumpFarm()
// Hasilnya otomatis ke-copy ke clipboard -> paste ke chat.
// Perekam ini cuma NYATET request, NGGAK ngirim/ngubah apa-apa. Aman.
// ============================================================================
(() => {
	const log = (window.__farmlog = window.__farmlog || [])
	const isApi = (u) => String(u).includes("/api/")
	const trim = (s) => (s == null ? null : String(s).slice(0, 800))

	// ---- patch fetch ----
	const origFetch = window.fetch.bind(window)
	window.fetch = async (...args) => {
		const [input, init = {}] = args
		const url = typeof input === "string" ? input : input && input.url
		const method = (init.method || (input && input.method) || "GET").toUpperCase()
		const res = await origFetch(...args)
		try {
			if (isApi(url)) {
				let resBody = null
				try { resBody = await res.clone().text() } catch {}
				const entry = { method, url, reqBody: trim(init.body), status: res.status, resBody: trim(resBody) }
				log.push(entry)
				console.log("%c[FARM]", "color:#22c55e;font-weight:bold", method, url, entry)
			}
		} catch {}
		return res
	}

	// ---- patch XHR ----
	const O = XMLHttpRequest.prototype.open
	const S = XMLHttpRequest.prototype.send
	XMLHttpRequest.prototype.open = function (m, u) {
		this.__m = m
		this.__u = u
		return O.apply(this, arguments)
	}
	XMLHttpRequest.prototype.send = function (b) {
		this.addEventListener("load", () => {
			try {
				if (isApi(this.__u)) {
					const entry = { method: this.__m, url: this.__u, reqBody: trim(b), status: this.status, resBody: trim(this.responseText) }
					log.push(entry)
					console.log("%c[FARM]", "color:#22c55e;font-weight:bold", this.__m, this.__u, entry)
				}
			} catch {}
		})
		return S.apply(this, arguments)
	}

	window.dumpFarm = () => {
		const s = JSON.stringify(log, null, 2)
		console.log(s)
		try { copy(s); console.log("%c✅ " + log.length + " request disalin ke clipboard. Paste ke chat.", "color:#22c55e;font-weight:bold") } catch {}
		return s
	}
	window.clearFarm = () => { log.length = 0; console.log("🧹 log dibersihin") }

	console.log("%c✅ FarmTown recon AKTIF. Main quest 'First Harvest', terus ketik: dumpFarm()", "color:#22c55e;font-weight:bold;font-size:14px")
})()
