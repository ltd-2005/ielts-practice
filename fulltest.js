/* Full test: runs Listening, Reading and Writing in exam order, each part straight after the last.
   The exercises come from test-config.js. Progress is kept per student in localStorage
   (ielts_full_<name>). Each skill page opens with #full to run its section. */
window.FT = (function(){
  'use strict';
  const ORDER = ['listening', 'reading', 'writing'];
  const LABEL = {listening: 'Listening', reading: 'Reading', writing: 'Writing', speaking: 'Speaking'};
  const PREFIX = {listening: 'irl_', reading: 'irt_', writing: 'irw_', speaking: 'irs_'};
  const ABOUT = {
    listening: 'Four parts, 40 questions. You have 45 minutes with the recording, then 5 minutes to check your answers.',
    reading: 'Three passages, about 40 questions, 60 minutes.',
    writing: 'Task 1 and Task 2 in 60 minutes. Spend about 20 minutes on Task 1 and 40 minutes on Task 2.',
    speaking: 'Parts 1, 2 and 3, about 15 minutes. You need a microphone and a quiet room.'
  };
  const LS = {
    get(k, d){ try{ const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; }catch(e){ return d; } },
    set(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} },
    del(k){ try{ localStorage.removeItem(k); }catch(e){} }
  };
  const slug = n => String(n || '').trim().toLowerCase().replace(/\s+/g, ' ');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const profileName = () => { const p = LS.get('ielts_profile', null); return p && p.name ? p.name : ''; };

  // Teacher preview: open index.html#testpreview to see the test while it is switched off.
  try{ if(location.hash === '#testpreview') sessionStorage.setItem('ielts_full_preview', '1'); }catch(e){}
  const preview = () => { try{ return sessionStorage.getItem('ielts_full_preview') === '1'; }catch(e){ return false; } };

  function cfg(){
    const c = window.IELTS_FULL_TEST;
    if(!c || !(c.enabled === true || preview())) return null;
    if(typeof c.listening !== 'string' || !Array.isArray(c.reading) || c.reading.length !== 3 || !Array.isArray(c.writing) || c.writing.length !== 2) return null;
    return c;
  }
  // a change to the exercises in test-config.js makes old progress void (renaming the test does not)
  const keyOf = c => JSON.stringify([c.listening, c.reading, c.writing]);
  const stKey = name => 'ielts_full_' + slug(name);
  function state(name){
    const c = cfg(); if(!c) return null;
    const s = LS.get(stKey(name || profileName()), null);
    return s && s.key === keyOf(c) ? s : null;
  }
  const save = (s, name) => LS.set(stKey(name || profileName()), s);
  const url = skill => skill + '.html#full';
  function clearSections(name){ ORDER.forEach(k => { LS.del(PREFIX[k] + 'fcur_' + slug(name)); LS.del(PREFIX[k] + 'fnext_' + slug(name)); LS.del(PREFIX[k] + 'fshuf_' + slug(name)); }); }
  function start(name){
    const c = cfg(); if(!c) return null;
    clearSections(name);
    save({key: keyOf(c), name: c.name, run: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), step: 0, startedAt: new Date().toISOString(), results: {}}, name);
    return url(ORDER[0]);
  }
  // the id that ties the parts of one test run together, so the teacher gets them in one email
  const run = () => { const s = state(); return s && s.run ? s.run : ''; };
  const last = skill => ORDER[ORDER.length - 1] === skill;
  function abandon(name){ clearSections(name || profileName()); LS.del(stKey(name || profileName())); }

  // Called at the top of each skill page. null: normal practice. {redirect:true}: leave for the home screen.
  function section(skill){
    if(location.hash !== '#full') return null;
    const c = cfg(), s = state();
    if(!c || !s || ORDER[s.step] !== skill){ location.replace('index.html'); return {redirect: true}; }
    const ids = skill === 'listening' ? c.listening : skill === 'reading' ? c.reading.slice() : c.writing.slice();
    return {skill, name: c.name, ids, step: s.step, label: LABEL[skill]};
  }
  function done(skill, result){
    const s = state(); if(!s || ORDER[s.step] !== skill) return;
    s.results[skill] = result || 'Done';
    s.step = ORDER.indexOf(skill) + 1;
    s.auto = s.step < ORDER.length;  // the next section starts by itself
    if(s.step >= ORDER.length) s.finishedAt = new Date().toISOString();
    save(s);
  }

  /* ---------- small UI pieces, styled with each page's own variables ---------- */
  function css(){
    if(document.getElementById('ft-css')) return;
    const st = document.createElement('style'); st.id = 'ft-css';
    st.textContent = `
.ft-main{max-width:820px;margin:0 auto;padding:clamp(28px,5vw,64px) clamp(16px,4vw,48px) 80px}
.ft-eyebrow{margin:0 0 10px;font-weight:700;color:var(--accent);font-size:.95rem}
.ft-main h1{font-size:clamp(2rem,4.4vw,3.1rem);line-height:1.05;margin:0}
.ft-main .ft-lede{color:var(--ink-2);font-size:1.05rem;margin:.7em 0 0;max-width:60ch}
.ft-steps{list-style:none;margin:32px 0 0;padding:0;border-top:2px solid var(--rule-strong)}
.ft-steps li{display:grid;grid-template-columns:48px minmax(0,1fr) auto;gap:16px;align-items:center;padding:16px 0;border-bottom:1px solid var(--rule)}
.ft-steps .n{font-size:1.8rem;font-weight:800;line-height:1;color:var(--ink-3)}
.ft-steps b{font-size:1.1rem}
.ft-steps .s{font-size:.9rem;font-weight:600;color:var(--ink-3)}
.ft-steps li.now .n,.ft-steps li.now .s{color:var(--accent)}
.ft-steps li.done .s{color:var(--ok)}
.ft-actions{display:flex;flex-wrap:wrap;align-items:center;gap:14px 22px;margin-top:30px}
.ft-err{margin-top:24px;padding:14px 16px;border:1px solid var(--bad-rule);background:var(--bad-tint);color:var(--bad);border-radius:var(--r-panel);font-weight:600}
.ft-note{margin:0 0 14px;color:var(--ink-2);font-weight:600}`;
    document.head.appendChild(st);
  }
  function confirmBox(title, body, yes){
    return new Promise(res => {
      const o = document.createElement('div'); o.className = 'overlay';
      o.innerHTML = `<div class="dialog" role="dialog" aria-modal="true"><h3>${esc(title)}</h3><p>${body}</p><div class="row"><button class="btn btn-primary" data-v="0">Cancel</button><button class="btn btn-line" data-v="1">${esc(yes)}</button></div></div>`;
      o.addEventListener('click', e => { const b = e.target.closest('button[data-v]'); if(e.target === o || b){ o.remove(); res(!!(b && b.dataset.v === '1')); } });
      document.body.appendChild(o);
      setTimeout(() => { const p = o.querySelector('.btn-primary'); p && p.focus(); }, 30);
    });
  }
  function stepsHtml(s){
    return `<ol class="ft-steps">${ORDER.map((k, i) => {
      const cls = i < s.step ? 'done' : i === s.step ? 'now' : '';
      const st = i < s.step ? esc(s.results[k] || 'Done') : i === s.step ? 'Now' : 'Later';
      return `<li class="${cls}"><span class="n num">${i + 1}</span><b>${LABEL[k]}</b><span class="s">${st}</span></li>`;
    }).join('')}</ol>`;
  }
  // The screen before each section: a click here starts the clock (and lets audio and the microphone start).
  function intro(o){
    css();
    const s = state(), c = cfg(); if(!s || !c) return;
    if(s.auto){ s.auto = false; save(s); if(!o.resume && !o.error){ o.onStart(); return; } }
    const old = document.getElementById('screen-full'); if(old) old.remove();
    document.querySelectorAll('.screen').forEach(x => { x.classList.add('hidden'); x.classList.remove('enter'); });
    const el = document.createElement('section'); el.className = 'screen enter'; el.id = 'screen-full';
    const label = LABEL[o.skill];
    el.innerHTML = `<header class="bar"><a class="wordmark" href="index.html" title="All skills">IELTS <span>practice</span></a><div class="spacer"></div><span class="who">${esc(profileName())}</span><button class="theme-btn" data-theme-toggle>${document.documentElement.dataset.theme === 'dark' ? 'Light' : 'Dark'}</button></header>
      <main class="ft-main">
        <p class="ft-eyebrow">${esc(c.name)}, section ${s.step + 1} of ${ORDER.length}</p>
        <h1>${label}</h1>
        <p class="ft-lede">${ABOUT[o.skill]} ${o.resume ? 'You started this section earlier. Your answers and the time used are kept.' : o.skill === 'listening' ? 'The recording and the timer start when you press Start.' : 'The timer starts when you press Start.'}</p>
        ${stepsHtml(s)}
        ${o.error ? `<div class="ft-err">${esc(o.error)}</div>` : `<div class="ft-actions"><button class="btn btn-primary" id="ftGo">${o.resume ? 'Resume ' : 'Start '}${label}</button><button class="textbtn" id="ftLeave">Leave the full test</button></div>`}
      </main>`;
    document.body.appendChild(el);
    window.scrollTo(0, 0);
    const go = el.querySelector('#ftGo');
    if(go){ go.onclick = () => o.onStart(); setTimeout(() => go.focus(), 60); }
    const lv = el.querySelector('#ftLeave');
    if(lv) lv.onclick = async () => {
      if(await confirmBox('Leave the full test?', 'Your progress in this full test will be lost. Sections you already finished have been sent to your teacher. To take the test again, start it over from the home screen.', 'Leave the test')){
        abandon(); location.href = 'index.html';
      }
    };
  }
  // After a section is submitted: wait for the result to reach the teacher (up to 20 s), then open the next section.
  function next(skill, sent){
    const nxt = ORDER[ORDER.indexOf(skill) + 1]; if(!nxt) return;
    css();
    document.querySelectorAll('.screen').forEach(x => x.classList.add('hidden'));
    const o = document.createElement('div'); o.className = 'overlay';
    o.innerHTML = `<div class="dialog" role="dialog" aria-modal="true" aria-live="polite"><h3>${LABEL[skill]} finished</h3><p>Saving your answers. ${LABEL[nxt]} starts in a moment, and its timer starts straight away.</p></div>`;
    document.body.appendChild(o);
    const wait = ms => new Promise(r => setTimeout(r, ms));
    Promise.race([Promise.all([Promise.resolve(sent).catch(() => {}), wait(1500)]), wait(20000)]).then(() => { location.href = url(nxt); });
  }
  // The results screen of the last section: a short summary and the way home.

  /* ---------- result reports: kept on this device so the last screen can offer them all ---------- */
  const DB = 'ielts_full_reports';
  function idb(){
    return new Promise((res, rej) => {
      try{
        const r = indexedDB.open(DB, 1);
        r.onupgradeneeded = () => r.result.createObjectStore('f');
        r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
      }catch(e){ rej(e); }
    });
  }
  const rkey = (skill, runId) => slug(profileName()) + '|' + (runId || run()) + '|' + skill;
  async function saveReport(skill, blob, name){
    try{
      if(!blob) return;
      const db = await idb(), k = rkey(skill);
      await new Promise((res, rej) => { const t = db.transaction('f', 'readwrite'); t.objectStore('f').put({blob, name, type: blob.type}, k); t.oncomplete = res; t.onerror = () => rej(t.error); });
      db.close();
      document.dispatchEvent(new Event('ft-report'));
    }catch(e){}
  }
  async function getReports(){
    const out = {};
    try{
      const db = await idb();
      await Promise.all(ORDER.map(k => new Promise(res => { const q = db.transaction('f').objectStore('f').get(rkey(k)); q.onsuccess = () => { if(q.result) out[k] = q.result; res(); }; q.onerror = () => res(); })));
      db.close();
    }catch(e){}
    return out;
  }
  function saveAs(blob, name){
    const u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = name; a.rel = 'noopener';
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000);
  }
  // a plain zip (no compression; the reports are already compressed)
  const CRC = (() => { const t = []; for(let n = 0; n < 256; n++){ let c = n; for(let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = u8 => { let c = 0xFFFFFFFF; for(let i = 0; i < u8.length; i++) c = CRC[(c ^ u8[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
  async function makeZip(files){
    const enc = new TextEncoder(), parts = [], cen = []; let off = 0;
    const d = new Date(), time = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1), date = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
    for(const f of files){
      const data = new Uint8Array(await f.blob.arrayBuffer()), nm = enc.encode(f.name), crc = crc32(data);
      const h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true);
      h.setUint16(10, time, true); h.setUint16(12, date, true); h.setUint32(14, crc, true); h.setUint32(18, data.length, true); h.setUint32(22, data.length, true); h.setUint16(26, nm.length, true); h.setUint16(28, 0, true);
      parts.push(h.buffer, nm, data);
      const c = new DataView(new ArrayBuffer(46));
      c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(10, 0, true);
      c.setUint16(12, time, true); c.setUint16(14, date, true); c.setUint32(16, crc, true); c.setUint32(20, data.length, true); c.setUint32(24, data.length, true); c.setUint16(28, nm.length, true); c.setUint32(42, off, true);
      cen.push(c.buffer, nm);
      off += 30 + nm.length + data.length;
    }
    const csize = cen.reduce((a, b) => a + (b.byteLength || b.length), 0);
    const e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, csize, true); e.setUint32(16, off, true);
    return new Blob([...parts, ...cen, e.buffer], {type: 'application/zip'});
  }
  async function downloadAll(){
    const r = await getReports(), files = ORDER.filter(k => r[k]).map(k => ({name: LABEL[k] + ' - ' + r[k].name, blob: r[k].blob}));
    if(!files.length) return;
    if(files.length === 1){ saveAs(files[0].blob, files[0].name); return; }
    const who = (profileName() || 'student').replace(/[\\/:*?"<>|]+/g, '').trim();
    saveAs(await makeZip(files), `${who} - full test reports.zip`);
  }
  async function renderDownloads(){
    const box = document.getElementById('ftDl'); if(!box) return;
    const r = await getReports(), have = ORDER.filter(k => r[k]);
    box.innerHTML = `<button class="btn btn-primary" id="ftDlAll" ${have.length ? '' : 'disabled'}>${have.length ? 'Download all reports' : 'Preparing your reports...'}</button>`
      + have.map(k => `<button class="btn btn-line" data-k="${k}">${LABEL[k]} report</button>`).join('');
    box.querySelector('#ftDlAll').onclick = downloadAll;
    box.querySelectorAll('button[data-k]').forEach(b => { b.onclick = () => saveAs(r[b.dataset.k].blob, r[b.dataset.k].name); });
  }
  document.addEventListener('ft-report', renderDownloads);
  function afterResults(skill){
    const b = document.getElementById('homeBtn'); if(!b) return;
    const i = ORDER.indexOf(skill); if(i < ORDER.length - 1) return;
    const s = LS.get(stKey(profileName()), null) || {results: {}};
    const end = b.parentElement;
    if(end && !end.querySelector('.ft-note')){
      const p = document.createElement('p'); p.className = 'ft-note';
      const bands = ORDER.slice(0, -1).filter(k => s.results && s.results[k]).map(k => `${LABEL[k]}: ${s.results[k]}`).join('. ');
      p.textContent = 'Full test finished. ' + (bands ? bands + '. ' : '') + 'Your teacher will mark your writing.';
      end.insertBefore(p, b); end.style.display = 'flex'; end.style.flexDirection = 'column'; end.style.alignItems = 'flex-start';
    }
    if(end && !document.getElementById('ftDl')){
      const d = document.createElement('div'); d.id = 'ftDl'; d.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px;margin:0 0 16px';
      end.insertBefore(d, b); renderDownloads();
    }
    b.textContent = 'Back to home';
    b.onclick = () => { location.href = 'index.html'; };
  }

  return {ORDER, LABEL, run, last, cfg, state, start, abandon, section, done, intro, next, afterResults, saveReport, confirmBox, url, preview};
})();
