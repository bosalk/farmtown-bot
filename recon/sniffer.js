// ============================================================================
// FarmTown RECON SNIFFER v2  (fetch + XHR + WebSocket)
// Aksi gameplay (cangkul/tanam/panen) kemungkinan lewat WebSocket, bukan HTTP.
// Versi ini nangkep frame WebSocket juga.
//
// CARA PAKAI (penting urutannya, biar WS ketangkep dari awal):
//   1. F12 -> Console -> paste SELURUH file ini -> Enter
//   2. REFRESH halaman (F5), terus LANGSUNG paste lagi & Enter (dalam ~2 detik)
//      -> ini biar koneksi WebSocket dibungkus perekam dari awal.
//   3. Main: Hoe -> Select Seed -> Plant -> Harvest -> Complete Order
//      Perhatiin baris oranye [FARM-WS->] / biru [FARM-WS<-] di Console.
//   4. Ketik: dumpFarm()  -> otomatis ke-copy -> paste ke chat.
// ============================================================================
(() => {
	const log = (window.__farmlog = window.__farmlog || [])
	const isApi = (u) => String(u).includes("/api/")
	const trim = (s) => (s == null ? null : String(s).slice(0, 1200))

	// ---- fetch ----
	if (!window.__farmFetchPatched) {
		const of = window.fetch.bind(window)
		window.fetch = async (...a) => {
			const [i, n = {}] = a
			const url = typeof i === "string" ? i : i && i.url
			const m = (n.method || (i && i.method) || "GET").toUpperCase()
			const r = await of(...a)
			try {
				if (isApi(url)) {
					let rb = null; try { rb = await r.clone().text() } catch {}
					const e = { kind: "http", method: m, url, reqBody: trim(n.body), status: r.status, resBody: trim(rb) }
					log.push(e); console.log("%c[FARM]", "color:#22c55e;font-weight:bold", m, url)
				}
			} catch {}
			return r
		}
		window.__farmFetchPatched = true
	}

	// ---- XHR ----
	if (!window.__farmXhrPatched) {
		const O = XMLHttpRequest.prototype.open, S = XMLHttpRequest.prototype.send
		XMLHttpRequest.prototype.open = function (m, u) { this.__m = m; this.__u = u; return O.apply(this, arguments) }
		XMLHttpRequest.prototype.send = function (b) {
			this.addEventListener("load", () => { try { if (isApi(this.__u)) {
				const e = { kind: "http", method: this.__m, url: this.__u, reqBody: trim(b), status: this.status, resBody: trim(this.responseText) }
				log.push(e); console.log("%c[FARM]", "color:#22c55e;font-weight:bold", this.__m, this.__u)
			} } catch {} })
			return S.apply(this, arguments)
		}
		window.__farmXhrPatched = true
	}

	// ---- WebSocket ----
	if (!window.__farmWsPatched) {
		const OWS = window.WebSocket
		class FarmWS extends OWS {
			constructor(...a) {
				super(...a)
				const url = String(a[0])
				log.push({ kind: "ws-open", url })
				console.log("%c[FARM-WS] OPEN", "color:#a855f7;font-weight:bold", url)
				this.addEventListener("message", (e) => {
					try {
						const d = typeof e.data === "string" ? e.data : "[binary]"
						log.push({ kind: "ws-recv", url, data: trim(d) })
						console.log("%c[FARM-WS<-]", "color:#3b82f6", d)
					} catch {}
				})
			}
			send(d) {
				try {
					const s = typeof d === "string" ? d : "[binary]"
					log.push({ kind: "ws-send", data: trim(s) })
					console.log("%c[FARM-WS->]", "color:#f59e0b;font-weight:bold", s)
				} catch {}
				return super.send(d)
			}
		}
		try { window.WebSocket = FarmWS } catch {}
		window.__farmWsPatched = true
	}

	window.dumpFarm = () => {
		const s = JSON.stringify(log, null, 2)
		console.log(s)
		try { copy(s); console.log("%c✅ " + log.length + " entri disalin ke clipboard. Paste ke chat.", "color:#22c55e;font-weight:bold") } catch {}
		return s
	}
	window.clearFarm = () => { log.length = 0; console.log("🧹 cleared") }

	const wsSeen = log.some((e) => String(e.kind).startsWith("ws"))
	console.log("%c✅ Recon v2 AKTIF (fetch+XHR+WebSocket)." + (wsSeen ? "" : " WS BELUM ketangkep — REFRESH + paste lagi cepet, baru main."), "color:#22c55e;font-weight:bold;font-size:14px")
})()
