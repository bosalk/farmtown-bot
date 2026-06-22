// FarmBot v4 — click-bot untuk FarmTown (https://play.farmtown.online)
//
// CARA KERJA (penting!):
//   Bot ini TIDAK "melihat" tanaman. Dia hanya MEREKAM klik kamu lalu MENGULANGNYA.
//   Kamu ajarin sekali (rekam 1 putaran), bot ngulang terus.
//
// CARA PAKAI:
//   1. Buka game, buka DevTools Console (F12 -> Console)
//   2. Paste SELURUH file ini -> Enter (muncul "FarmBot v4 (full-cycle) siap")
//   3. fbRec("cycle")    -> mulai rekam. Lalu main 1 putaran: panen / tanam / claim.
//                          Tiap klik muncul: ⏺️ [cycle] #1 (+Xs)
//   4. fbRecStop()       -> simpan (lihat "N klik, durasi ~Xs"; N harus > 0!)
//   5. fbPlay("cycle")   -> tes sekali (bot niru gerakanmu)
//   6. fbLoop("cycle")   -> jalan terus  |  fbStop() -> berhenti
//
// PERINTAH LAIN:
//   fbList()             -> lihat semua rutin tersimpan
//   fbDel("nama")        -> hapus 1 rutin
//   fbLoop(["carrot","corn"]) -> chain beberapa rutin dalam 1 loop
//
// CATATAN:
//   - Rekaman tersimpan di localStorage (key: farmbot_lib_v4), jadi bertahan walau reload.
//   - TAPI script ini hilang tiap reload -> paste lagi (rekaman tetap aman).
//   - Replay "buta": kalau layout/kamera geser atau crop belum tumbuh, bisa salah klik.
//   - Jangan resize/geser window pas loop jalan.

(() => {
  if (window.__fbStop) window.__fbStop();
  const cv = document.querySelector('canvas');
  if (!cv) { console.error('❌ Canvas nggak ketemu'); return; }
  const LS = 'farmbot_lib_v4';
  let LIB = {}; try { LIB = JSON.parse(localStorage.getItem(LS) || '{}'); } catch (e) {}
  const save = () => localStorage.setItem(LS, JSON.stringify(LIB));
  const rect = () => cv.getBoundingClientRect();
  const norm = (cx, cy) => { const r = rect(); return { x: (cx - r.left) / r.width, y: (cy - r.top) / r.height }; };
  const toC = p => { const r = rect(); return { x: r.left + p.x * r.width, y: r.top + p.y * r.height }; };
  const rnd = (a, b) => a + Math.random() * (b - a);
  function fire(t, x, y) {
    const o = { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0, buttons: t === 'down' ? 1 : 0, pointerId: 1, pointerType: 'mouse', isPrimary: true, view: window };
    cv.dispatchEvent(new PointerEvent('pointer' + t, o));
    cv.dispatchEvent(new MouseEvent('mouse' + t, o));
  }
  function clickXY(c) {
    fire('move', c.x, c.y); fire('down', c.x, c.y);
    setTimeout(() => {
      fire('up', c.x, c.y);
      cv.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, clientX: c.x, clientY: c.y, button: 0, view: window }));
    }, 60);
  }
  let recName = null, recArr = null, lastT = 0;
  cv.addEventListener('pointerdown', e => {
    if (!recName) return;
    const now = Date.now();
    const delay = lastT ? Math.min(now - lastT, 480000) : 600;
    lastT = now;
    const p = norm(e.clientX, e.clientY);
    recArr.push({ x: p.x, y: p.y, delay });
    console.log('⏺️ [' + recName + '] #' + recArr.length + ' (+' + Math.round(delay / 1000) + 's)');
  }, true);
  window.fbRec = (name) => {
    if (!name) return console.error('kasih nama: fbRec("cycle")');
    recName = name; recArr = []; lastT = 0;
    console.log('%c⏺️ REKAM "' + name + '" — main 1 putaran penuh. Kelar: fbRecStop()', 'color:#e80;font-weight:bold');
  };
  window.fbRecStop = () => {
    if (!recName) return console.error('belum mulai rekam');
    LIB[recName] = recArr; save();
    const t = recArr.reduce((a, s) => a + s.delay, 0);
    console.log('%c⏹️ "' + recName + '" tersimpan: ' + recArr.length + ' klik, durasi ~' + Math.round(t / 1000) + 's', 'color:#0a0;font-weight:bold');
    recName = null;
  };
  window.fbList = () => {
    const o = {};
    for (const k in LIB) { const t = LIB[k].reduce((a, s) => a + s.delay, 0); o[k] = LIB[k].length + ' klik / ~' + Math.round(t / 1000) + 's'; }
    console.table(o); return Object.keys(LIB);
  };
  window.fbDel = (name) => { delete LIB[name]; save(); console.log('🗑️ "' + name + '" dihapus'); };
  async function playSeq(arr, check) {
    for (const s of arr) {
      if (check && !window.__fbRun) break;
      await new Promise(r => setTimeout(r, Math.max(150, s.delay * rnd(0.9, 1.15))));
      clickXY(toC(s));
    }
  }
  window.fbPlay = async (name) => {
    const arr = LIB[name];
    if (!arr) return console.error('rutin "' + name + '" nggak ada — fbList()');
    console.log('▶️ play "' + name + '"'); await playSeq(arr, false); console.log('✅ selesai');
  };
  window.fbLoop = async (names, o = {}) => {
    names = Array.isArray(names) ? names : (names ? [names] : Object.keys(LIB));
    const bad = names.filter(n => !LIB[n]);
    if (bad.length) return console.error('rutin nggak ada:', bad.join(', '));
    if (!names.length) return console.error('belum ada rutin — fbRec("nama") dulu');
    window.__fbRun = true; let loop = 0;
    console.log('🔁 LOOP:', names.join(' → '), '| fbStop() stop');
    while (window.__fbRun) {
      loop++; console.log('🔄 putaran #' + loop);
      for (const n of names) { if (!window.__fbRun) break; console.log('▶️ "' + n + '"'); await playSeq(LIB[n], true); }
      if (!window.__fbRun) break;
      await new Promise(r => setTimeout(r, rnd(o.minGap || 3000, o.maxGap || 6000)));
    }
    console.log('⏹️ berhenti (total ' + loop + ' putaran)');
  };
  window.__fbStop = window.fbStop = () => { window.__fbRun = false; };
  console.log('%c🤖 FarmBot v4 (full-cycle) siap', 'color:#0a0;font-weight:bold');
})();
