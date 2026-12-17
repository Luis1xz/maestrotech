/* Práctica interactiva de Legado Docente para English for My Classroom.
   Tarjetas de vocabulario, pronunciación, repaso rápido y preguntas dentro de los videos. */
(() => {
  const X = window.LDX
  if (!X) return
  const KEY = 'ld-en-x-w' + X.week
  let S = {}
  try { S = JSON.parse(localStorage.getItem(KEY) || '{}') || {} } catch (e) {}
  S.k = S.k || {}; S.p = S.p || {}; S.v = S.v || {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)) } catch (e) {} }
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
  const rnd = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }
  const norm = (t) => t.toLowerCase().replace(/[’]/g, "'").replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim()
  const cards = X.cards || []

  /* ---------- audio ---------- */
  const banks = {}
  const bank = (file) => banks[file] || (banks[file] = fetch(file).then((r) => (r.ok ? r.json() : {})).catch(() => ({})))
  const blobs = {}
  const player = new Audio()
  const src = async (id) => {
    if (blobs[id]) return blobs[id]
    const j = id.startsWith('vl-') ? await bank('xaudio.json') : await bank('audio.json')
    if (!j[id]) throw new Error('missing ' + id)
    return (blobs[id] = URL.createObjectURL(new Blob([Uint8Array.from(atob(j[id]), (c) => c.charCodeAt(0))], { type: 'audio/mpeg' })))
  }
  const play = (id, rate) => new Promise(async (res) => {
    try {
      player.pause(); player.src = await src(id); player.playbackRate = rate || 1
      player.onended = player.onerror = () => res()
      await player.play()
    } catch (e) { res() }
  })
  const playCard = (c, slow) => (slow && c.slow ? play('slow-' + c.f) : play(c.f, slow ? 0.8 : 1))
  document.addEventListener('play', (e) => { if (e.target.tagName === 'VIDEO') player.pause() }, true)

  /* ---------- iconos ---------- */
  const I = {
    cards: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="14" height="14" rx="2"/><path d="M7 2h12a2 2 0 0 1 2 2v12"/></svg>',
    mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 17v5"/></svg>',
    quiz: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9"/></svg>',
    spk: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>',
  }

  /* ---------- sección de práctica ---------- */
  const hero = document.querySelector('section.hero')
  if (hero && cards.length) {
    const sec = document.createElement('section')
    sec.className = 'band ldx'
    sec.setAttribute('aria-labelledby', 'ldx-h')
    hero.after(sec)
    const draw = () => {
      const known = cards.filter((c) => S.k[c.f] === 2).length
      const pr = Object.keys(S.p).length
      sec.innerHTML = `<div class="wrap"><h2 id="ldx-h">Practice on your own</h2>
<p class="lead">Practique a su ritmo entre sesiones. Su avance se guarda en su cuenta.</p>
<div class="ldx-grid">
<button type="button" class="ldx-card" data-open="cards"><span class="ldx-ico">${I.cards}</span><b>Flashcards</b><span>Escuche cada frase de la semana, piense qué significa y voltee la tarjeta.</span><span class="meta">${known} de ${cards.length} dominadas</span></button>
<button type="button" class="ldx-card" data-open="pron"><span class="ldx-ico">${I.mic}</span><b>Pronunciation</b><span>Escuche el modelo, grábese y compare su voz frase por frase.</span><span class="meta">${pr ? pr + ' frases practicadas' : 'Frase por frase'}</span></button>
<button type="button" class="ldx-card" data-open="quiz"><span class="ldx-ico">${I.quiz}</span><b>Quick review</b><span>Ocho preguntas rápidas: escuchar, traducir y ordenar palabras.</span><span class="meta">${S.best != null ? 'Mejor resultado: ' + S.best + ' de 8' : 'Corrección inmediata'}</span></button>
</div></div>`
    }
    draw()
    sec.addEventListener('click', (e) => { const b = e.target.closest('[data-open]'); if (b) open(b.dataset.open) })
    X.redraw = draw
  }

  /* ---------- ventana ---------- */
  const modal = document.createElement('div')
  modal.className = 'ldx-modal'; modal.hidden = true
  modal.innerHTML = '<div class="ldx-box" role="dialog" aria-modal="true" aria-labelledby="ldx-t"><div class="ldx-top"><h3 id="ldx-t"></h3><button type="button" class="ldx-x" aria-label="Cerrar">×</button></div><div class="ldx-body"></div></div>'
  document.body.appendChild(modal)
  const body = modal.querySelector('.ldx-body'), title = modal.querySelector('#ldx-t')
  let last = null, onKey = null
  const close = () => { modal.hidden = true; player.pause(); stopRec(); onKey = null; document.body.style.overflow = ''; if (X.redraw) X.redraw(); if (last) last.focus() }
  modal.querySelector('.ldx-x').onclick = close
  modal.addEventListener('click', (e) => { if (e.target === modal) close() })
  document.addEventListener('keydown', (e) => { if (modal.hidden) return; if (e.key === 'Escape') close(); else if (onKey) onKey(e) })
  function open(mode) {
    last = document.activeElement
    modal.hidden = false; document.body.style.overflow = 'hidden'
    ;({ cards: flash, pron, quiz })[mode]()
    modal.querySelector('.ldx-x').focus()
  }

  /* ---------- tarjetas ---------- */
  function flash() {
    title.textContent = 'Flashcards'
    let deck = [...cards.filter((c) => S.k[c.f] !== 2), ...cards.filter((c) => S.k[c.f] === 2)]
    let i = 0
    const go = () => {
      const c = deck[i], known = cards.filter((x) => S.k[x.f] === 2).length
      body.innerHTML = `<p class="ldx-small">Tarjeta ${i + 1} de ${deck.length} · ${known} dominadas</p><div class="ldx-bar"><i style="width:${(known / cards.length) * 100}%"></i></div>
<div class="ldx-flip"><div class="ldx-face" tabindex="0" role="button" aria-label="Voltear la tarjeta">
<div>${c.who ? `<span class="ldx-who">${esc(c.who)} en el video</span>` : ''}<p class="ldx-en" lang="en">${esc(c.en)}</p><span class="ldx-small">Toque la tarjeta para ver la traducción</span></div>
<div class="bk"><p class="ldx-es">${esc(c.es)}</p><p class="ldx-small" lang="en">${esc(c.en)}</p></div></div></div>
<div class="row"><button type="button" class="btn" data-a="say">${I.spk} Escuchar</button><button type="button" class="btn" data-a="slow">Más despacio</button></div>
<div class="row" style="margin-top:14px"><button type="button" class="btn" data-a="no">Todavía no</button><button type="button" class="btn p" data-a="yes">Ya la sé</button><button type="button" class="btn" data-a="prev" aria-label="Anterior">‹</button><button type="button" class="btn" data-a="next" aria-label="Siguiente">›</button></div>`
      const face = body.querySelector('.ldx-face')
      const flip = () => face.classList.toggle('on')
      face.onclick = flip
      face.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip() } }
      body.querySelector('[data-a="say"]').onclick = () => playCard(c)
      body.querySelector('[data-a="slow"]').onclick = () => playCard(c, true)
      body.querySelector('[data-a="yes"]').onclick = () => { S.k[c.f] = 2; save(); next() }
      body.querySelector('[data-a="no"]').onclick = () => { S.k[c.f] = 1; save(); deck.push(deck.splice(i, 1)[0]); if (i >= deck.length) i = 0; go() }
      body.querySelector('[data-a="prev"]').onclick = () => { i = (i - 1 + deck.length) % deck.length; go() }
      body.querySelector('[data-a="next"]').onclick = next
      playCard(c)
    }
    const next = () => { i = (i + 1) % deck.length; go() }
    onKey = (e) => { if (e.key === 'ArrowRight') next(); if (e.key === 'ArrowLeft') { i = (i - 1 + deck.length) % deck.length; go() } }
    go()
  }

  /* ---------- pronunciación ---------- */
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition
  let rec = null, recog = null, stream = null
  const stopRec = () => { try { if (rec && rec.state === 'recording') rec.stop() } catch (e) {} try { if (recog) recog.abort() } catch (e) {} if (stream) stream.getTracks().forEach((t) => t.stop()); stream = null }
  function pron() {
    title.textContent = 'Pronunciation'
    const list = cards.filter((c) => c.en.split(' ').length >= 2)
    let i = 0, mine = null
    const go = () => {
      const c = list[i]; mine = null
      const best = S.p[c.f]
      body.innerHTML = `<p class="ldx-small">Frase ${i + 1} de ${list.length}${best != null ? ` · su mejor resultado: ${best}%` : ''}</p><div class="ldx-bar"><i style="width:${((i + 1) / list.length) * 100}%"></i></div>
<p class="ldx-words" lang="en">${esc(c.en)}</p><p class="ldx-small">${esc(c.es)}</p>
<div class="row" style="margin-top:14px"><button type="button" class="btn" data-a="say">${I.spk} Escuchar el modelo</button><button type="button" class="btn" data-a="slow">Más despacio</button></div>
<div class="row" style="margin-top:10px"><button type="button" class="btn p ldx-rec" data-a="rec">● Grabarme</button><button type="button" class="btn" data-a="mine" disabled>Escuchar mi voz</button><button type="button" class="btn" data-a="both" disabled>Modelo y yo</button></div>
<div class="ldx-res" aria-live="polite" style="margin-top:16px"></div>
${SR ? `<label class="ldx-vtog" style="margin-top:14px"><input type="checkbox" data-a="auto" ${S.auto ? 'checked' : ''}> Revisar mi pronunciación automáticamente</label><p class="ldx-small" style="margin-top:4px">La revisión automática usa el reconocimiento de voz de su navegador, que puede procesar el audio en internet. Sin ella, la grabación no sale de este dispositivo.</p>` : '<p class="ldx-small" style="margin-top:14px">Compare su grabación con el modelo de oído. Su grabación no sale de este dispositivo.</p>'}
<div class="row" style="margin-top:16px"><button type="button" class="btn" data-a="prev">‹ Anterior</button><button type="button" class="btn" data-a="next">Siguiente ›</button></div>`
      const $ = (a) => body.querySelector(`[data-a="${a}"]`), res = body.querySelector('.ldx-res'), rb = $('rec')
      $('say').onclick = () => playCard(c)
      $('slow').onclick = () => playCard(c, true)
      $('prev').onclick = () => { stopRec(); i = (i - 1 + list.length) % list.length; go() }
      $('next').onclick = () => { stopRec(); i = (i + 1) % list.length; go() }
      if ($('auto')) $('auto').onchange = (e) => { S.auto = e.target.checked; save() }
      const playMine = () => new Promise((r) => { if (!mine) return r(); const a = new Audio(mine); a.onended = a.onerror = r; a.play().catch(r) })
      $('mine').onclick = playMine
      $('both').onclick = async () => { await playCard(c); await new Promise((r) => setTimeout(r, 350)); await playMine() }
      rb.onclick = async () => {
        if (rec && rec.state === 'recording') { stopRec(); return }
        if (!navigator.mediaDevices || !window.MediaRecorder) { res.innerHTML = '<p class="msg no">Este navegador no permite grabar. Pruebe con Chrome o con la grabadora de su celular.</p>'; return }
        try {
          player.pause()
          stream = await navigator.mediaDevices.getUserMedia({ audio: true })
          const ch = []; rec = new MediaRecorder(stream)
          rec.ondataavailable = (x) => ch.push(x.data)
          rec.onstop = () => {
            if (stream) stream.getTracks().forEach((t) => t.stop()); stream = null
            if (mine) URL.revokeObjectURL(mine)
            mine = URL.createObjectURL(new Blob(ch, { type: rec.mimeType }))
            rb.textContent = '● Grabar de nuevo'; rb.classList.remove('on'); $('mine').disabled = false; $('both').disabled = false
            if (!heard) { res.innerHTML = '<p class="msg">Escuche su voz y compárela con el modelo.</p>'; if (!S.p[c.f]) { S.p[c.f] = S.p[c.f] || 0; save() } }
          }
          let heard = false
          if (SR && S.auto) {
            recog = new SR(); recog.lang = 'en-US'; recog.interimResults = false; recog.maxAlternatives = 3
            recog.onresult = (ev) => {
              heard = true
              const alts = [...ev.results[0]].map((a) => a.transcript)
              const want = norm(c.en).split(' ')
              let bestHit = null
              for (const t of alts) {
                const got = new Set(norm(t).split(' '))
                const hit = want.map((w) => got.has(w))
                if (!bestHit || hit.filter(Boolean).length > bestHit.filter(Boolean).length) bestHit = hit
              }
              const pct = Math.round((bestHit.filter(Boolean).length / want.length) * 100)
              const words = c.en.split(' ')
              res.innerHTML = `<p class="ldx-score">${pct}%</p><p class="ldx-words" lang="en">${words.map((w, k) => `<span class="${bestHit[k] ? 'hit' : 'miss'}">${esc(w)}</span>`).join(' ')}</p><p class="msg ${pct >= 80 ? 'ok' : 'no'}">${pct >= 80 ? 'Muy bien. Se entiende con claridad.' : 'Escuche de nuevo las palabras subrayadas y repita.'}</p>`
              S.p[c.f] = Math.max(S.p[c.f] || 0, pct); save()
              if (rec && rec.state === 'recording') rec.stop()
            }
            recog.onerror = () => {}
            recog.onend = () => { if (rec && rec.state === 'recording') rec.stop() }
            try { recog.start() } catch (e) {}
          }
          rec.start(); rb.textContent = '■ Detener'; rb.classList.add('on'); res.innerHTML = '<p class="msg">Grabando… diga la frase.</p>'
          setTimeout(() => { if (rec && rec.state === 'recording') stopRec() }, 9000)
        } catch (e) { res.innerHTML = '<p class="msg no">El micrófono está bloqueado. Permítalo en el navegador e inténtelo de nuevo.</p>' }
      }
    }
    go()
  }

  /* ---------- repaso rápido ---------- */
  function quiz() {
    title.textContent = 'Quick review'
    const pool = rnd(cards).slice(0, 8)
    let i = 0, ok = 0
    const go = () => {
      if (i >= pool.length) {
        S.best = Math.max(S.best || 0, ok); save()
        body.innerHTML = `<p class="ldx-score">${ok} de ${pool.length}</p><p class="msg ${ok >= 6 ? 'ok' : ''}">${ok >= 6 ? 'Excelente trabajo.' : 'Repase las tarjetas y vuelva a intentarlo.'}</p><div class="row" style="margin-top:14px"><button type="button" class="btn p" data-a="again">Otra ronda</button><button type="button" class="btn" data-a="cards">Ir a las tarjetas</button></div>`
        body.querySelector('[data-a="again"]').onclick = quiz
        body.querySelector('[data-a="cards"]').onclick = flash
        return
      }
      const c = pool[i], words = c.en.split(' ')
      const kind = words.length >= 3 && words.length <= 9 && i % 3 === 2 ? 'order' : i % 3 === 0 ? 'listen' : 'trans'
      const head = `<p class="ldx-small">Pregunta ${i + 1} de ${pool.length} · ${ok} correctas</p><div class="ldx-bar"><i style="width:${(i / pool.length) * 100}%"></i></div>`
      const nextBtn = '<div class="row"><button type="button" class="btn p" data-a="next" hidden>Siguiente ›</button></div>'
      if (kind === 'order') {
        body.innerHTML = head + `<p class="q"><b>Ordene las palabras.</b></p><p class="ldx-small">${esc(c.es)}</p><div class="ldx-tok" data-z="ans" aria-label="Su respuesta"></div><div class="ldx-tok" data-z="bank">${rnd(words.map((w, k) => [w, k])).map(([w, k]) => `<button type="button" data-k="${k}">${esc(w)}</button>`).join('')}</div><div class="row"><button type="button" class="btn" data-a="check">Revisar</button></div><p class="msg" aria-live="polite"></p>` + nextBtn
        const A = body.querySelector('[data-z="ans"]'), B = body.querySelector('[data-z="bank"]'), m = body.querySelector('.msg')
        B.onclick = (e) => { const b = e.target.closest('button'); if (b) A.appendChild(b) }
        A.onclick = (e) => { const b = e.target.closest('button'); if (b) B.appendChild(b) }
        body.querySelector('[data-a="check"]').onclick = () => {
          const got = [...A.children].map((b) => words[+b.dataset.k]).join(' ')
          if (A.children.length < words.length) { m.className = 'msg'; m.textContent = 'Use todas las palabras.'; return }
          const r = norm(got) === norm(c.en)
          m.className = 'msg ' + (r ? 'ok' : 'no'); m.textContent = r ? '¡Correcto!' : 'La respuesta es: ' + c.en
          if (r) ok++
          body.querySelector('[data-a="check"]').disabled = true; body.querySelector('[data-a="next"]').hidden = false; playCard(c)
        }
      } else {
        const others = rnd(cards.filter((x) => x.f !== c.f && x.en !== c.en)).slice(0, 2)
        const opts = rnd([c, ...others])
        body.innerHTML = head + (kind === 'listen'
          ? `<p class="q"><b>Escuche y elija la frase.</b></p><div class="row"><button type="button" class="btn" data-a="say">${I.spk} Escuchar</button></div>`
          : `<p class="q"><b>¿Cómo se dice en inglés?</b></p><p class="ldx-es">${esc(c.es)}</p>`) +
          `<div class="ldx-opts">${opts.map((o) => `<button type="button" class="ldx-opt" lang="en" data-f="${esc(o.f)}">${esc(o.en)}</button>`).join('')}</div><p class="msg" aria-live="polite"></p>` + nextBtn
        if (kind === 'listen') { body.querySelector('[data-a="say"]').onclick = () => playCard(c); playCard(c) }
        const m = body.querySelector('.msg'); let done = false
        body.querySelectorAll('.ldx-opt').forEach((b) => (b.onclick = () => {
          if (done) return
          const r = b.dataset.f === c.f
          b.classList.add(r ? 'r' : 'w')
          if (!r) body.querySelector(`.ldx-opt[data-f="${CSS.escape(c.f)}"]`).classList.add('r')
          m.className = 'msg ' + (r ? 'ok' : 'no'); m.textContent = r ? '¡Correcto! ' + c.es : 'Era: ' + c.en
          if (r) ok++
          done = true; body.querySelector('[data-a="next"]').hidden = false
          if (kind !== 'listen') playCard(c)
        }))
      }
      const nb = body.querySelector('[data-a="next"]')
      nb.onclick = () => { i++; go() }
    }
    go()
  }

  /* ---------- preguntas dentro del video ---------- */
  const cues = X.cues || {}
  document.querySelectorAll('video').forEach((v) => {
    const key = v.getAttribute('src'), qs = cues[key]
    if (!qs || !qs.length) return
    const box = v.closest('.vid') || v.parentElement
    const ov = document.createElement('div'); ov.className = 'ldx-vq'; ov.hidden = true
    box.appendChild(ov)
    const tog = document.createElement('label'); tog.className = 'ldx-vtog'
    tog.innerHTML = `<input type="checkbox" ${S.vq === false ? '' : 'checked'}> Preguntas durante el video`
    const row = box.nextElementSibling && box.nextElementSibling.classList.contains('row') ? box.nextElementSibling : null
    if (row) row.appendChild(tog); else box.after(tog)
    tog.querySelector('input').onchange = (e) => { S.vq = e.target.checked; save() }
    const asked = new Set()
    const ask = (q, idx) => {
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {})
      v.pause(); ov.hidden = false
      ov.innerHTML = `<div class="in"><span class="k">Pregunta ${idx + 1} de ${qs.length}</span><p class="q" lang="en">${esc(q.q)}</p><p class="s">${esc(q.es)}</p><div class="ldx-opts">${q.o.map((o, k) => `<button type="button" class="ldx-opt" lang="en" data-k="${k}">${esc(o)}</button>`).join('')}</div><p class="msg" aria-live="polite"></p><div class="row"><button type="button" class="btn p" data-go hidden>Continuar el video</button><button type="button" class="btn" data-skip>Omitir</button></div></div>`
      const m = ov.querySelector('.msg'), go = ov.querySelector('[data-go]')
      let tries = 0
      ov.querySelectorAll('.ldx-opt').forEach((b) => (b.onclick = () => {
        const r = +b.dataset.k === q.a; tries++
        b.classList.add(r ? 'r' : 'w')
        m.className = 'msg ' + (r ? 'ok' : 'no'); m.textContent = r ? '¡Correcto! ' + q.why : 'Inténtelo otra vez.'
        if (r || tries >= 2) {
          if (!r) { ov.querySelector(`.ldx-opt[data-k="${q.a}"]`).classList.add('r'); m.textContent = 'La respuesta correcta está marcada. ' + q.why }
          ov.querySelectorAll('.ldx-opt').forEach((x) => (x.disabled = true))
          go.hidden = false; go.focus()
          S.v[key] = S.v[key] || {}; S.v[key][idx] = r ? 1 : 0; save()
        }
      }))
      const resume = () => { ov.hidden = true; v.play().catch(() => {}) }
      go.onclick = resume
      ov.querySelector('[data-skip]').onclick = resume
      ov.querySelector('.ldx-opt').focus()
    }
    v.addEventListener('timeupdate', () => {
      if (S.vq === false || v.seeking) return
      qs.forEach((q, idx) => { if (!asked.has(idx) && v.currentTime >= q.t && v.currentTime < q.t + 1.2) { asked.add(idx); ask(q, idx) } })
    })
    v.addEventListener('seeked', () => { qs.forEach((q, idx) => { if (v.currentTime < q.t - 0.5) asked.delete(idx) }) })
    v.addEventListener('ended', () => asked.clear())
  })
})()
