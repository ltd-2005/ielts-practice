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
    b.textContent = 'Back to home';
    b.onclick = () => { location.href = 'index.html'; };
  }

  return {ORDER, LABEL, run, last, cfg, state, start, abandon, section, done, intro, next, afterResults, confirmBox, url, preview};
})();
