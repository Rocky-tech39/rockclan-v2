import { esc, fmtD, timeAgo, todayKST, expected, C } from './util.js?v=20270101k';
import { store, isDemo } from './store.js?v=20270101k';
import { isConfirmed } from './data.js?v=20270101k';
import { soloOdds } from './rating.js?v=20270101k';

let draft = null;
let focusTeam = null;
const openSubs = new Set(); // 세트 기록을 펼쳐 둔 제출 // 선수 추가 후 같은 칸에 다시 커서
// 맵 이름 앞의 "2:2", "3:3", "4:4" → 팀당 인원 (없으면 0 = 개인전 맵)
const teamSize = map => { const m = /^(\d)\s*:\s*(\d)/.exec(map || ''); return m ? +m[1] : 0; };
// 세트 맵이 바뀌면 개인전/팀전 형식을 맵에 맞춤
function fitSet(d, s) {
  const n = teamSize(s.map);
  if (n >= 2) {
    if (s.type !== 'team') { s.type = 'team'; s.t1 = []; s.t2 = []; delete s.p1; delete s.p2; }
    s.t1 = (s.t1 || []).slice(0, n); s.t2 = (s.t2 || []).slice(0, n);
    if (!s.t1.length && d.t1.length === n) s.t1 = d.t1.slice();
    if (!s.t2.length && d.t2.length === n) s.t2 = d.t2.slice();
  } else if (s.type === 'team' && d.kind === 'pro') {
    s.type = 'solo'; s.p1 = ''; s.p2 = ''; delete s.t1; delete s.t2;
  }
}
const newDraft = () => ({ kind: 'pro', date: todayKST(), t1: [], t2: [], sets: [], confirmer: '', autoPair: true });

// 프로리그: 팀1·팀2에 넣은 순서대로 개인전 세트 짝짓기 (1번 vs 1번, 2번 vs 2번 …)
// 같은 짝이 이미 있으면 맵·승패·에결 그대로 유지, 팀전 세트는 뒤에 그대로 둠
function pairUp(d, defMap) {
  const n = Math.min(d.t1.length, d.t2.length);
  if (!n) return;
  // 직접 추가한 개인전 세트(에결 등, extra)는 자동 짝짓기에서 건드리지 않고 그대로 둠
  const solo = d.sets.filter(s => s.type === 'solo' && !s.extra), others = d.sets.filter(s => s.type !== 'solo' || s.extra);
  const made = [];
  for (let k = 0; k < n; k++) {
    const p1 = d.t1[k], p2 = d.t2[k];
    const same = solo.find(s => s.p1 === p1 && s.p2 === p2 && !made.includes(s));
    made.push(same || { type: 'solo', map: (solo[k] && solo[k].map) || defMap, p1, p2, side: 0 });
  }
  d.sets = [...made, ...others];
}

export async function render(app, el, p) {
  if (!draft) draft = newDraft();
  if (app.me && !draft.t1.length && !draft.t2.length && !draft._init) { draft.t1 = [app.me]; draft._init = true; }
  const subs = app.subs;
  const me = app.me;
  const sideOf = (s, id) => s.team1.includes(id) ? 1 : s.team2.includes(id) ? 2 : 0;
  const statusOf = s => s.status === 'pending' && isConfirmed(s) ? 'auto' : s.status;
  const toConfirm = me ? subs.filter(s => s.status === 'pending' && !isConfirmed(s) && s.submitter !== me && sideOf(s, me) && sideOf(s, me) !== sideOf(s, s.submitter)) : [];
  const mine = me ? subs.filter(s => s.submitter === me) : [];
  const regs = (app.pendingRegs || []).filter(r => app.isAdmin() || r.submitter === me);
  const RACE_KO_ = { Protoss: '프로토스', Terran: '테란', Zerg: '저그', Random: '랜덤' };
  const fixes = app.fixes || [];
  const fixConfirm = me ? fixes.filter(f => f.status === 'pending' && !isConfirmed(f) && f.submitter !== me && f.team1.includes(me)) : [];
  const myFixes = me ? fixes.filter(f => f.submitter === me) : [];
  const doneFixes = fixes.filter(f => isConfirmed(f));
  const fixRow = (f, actions) => `<div class="subrow" style="display:grid;grid-template-columns:64px minmax(0,1fr) auto;gap:12px;align-items:center;background:var(--card2);border-radius:10px;padding:10px 14px;margin-top:8px">
    <span class="num mute small">${fmtD(f.match_date)}</span>
    <div style="min-width:0"><div style="font-weight:600"><span class="tag warn">수정 요청</span> ${esc(f.sets.fix.title || '')}</div>
      <div style="font-size:14px;margin-top:3px">${esc(f.sets.fix.summary || '')}</div>
      <div class="small mute">요청 ${esc(f.submitter)} · ${timeAgo(f.created_at)} · 사유: ${esc(f.sets.fix.reason || '')}${f.confirmed_by ? ` · 확인 ${esc(f.confirmed_by)}` : ''}${f.dispute_reason ? ` · 이의: ${esc(f.dispute_reason)}` : ''}</div></div>
    <div class="row">${actions || `<span class="tag ${ST[statusOf(f)][1]}">${ST[statusOf(f)][0]}</span>`}</div></div>`;
  const others = subs.filter(s => s.status !== 'canceled' && !toConfirm.includes(s) && !mine.includes(s)).slice(0, 15);
  const ST = { pending: ['대기', 'mute'], confirmed: ['확인됨 · 반영', 'ok'], auto: ['자동 반영', 'ok'], disputed: ['이의 제기', 'warn'], canceled: ['취소', 'mute'] };
  const title = s => `${s.kind === 'pro' ? '프로리그' : s.kind === 'solo' ? '개인전' : '팀전'} · ${s.team1.map(esc).join(' · ')} vs ${s.team2.map(esc).join(' · ')}`;
  const score = s => { const w = s.sets.filter(x => x.side === 1).length; return `${w}:${s.sets.length - w}`; };
  const setDetail = s => {
    if (!openSubs.has(s.id) || !Array.isArray(s.sets)) return '';
    const w = side => side === 1 ? 'w1' : side === 2 ? 'w2' : '';
    return `<div class="subsets">${s.sets.map((x, i) => {
      const A = x.p1 ? [x.p1] : (x.t1 || (s.kind !== 'pro' ? s.team1 : [])), B = x.p2 ? [x.p2] : (x.t2 || (s.kind !== 'pro' ? s.team2 : []));
      return `<div class="sset ${w(x.side)}"><span class="num mute">${i + 1}세트</span><span class="mute">${x.ace ? '<span class="tag ace">에결</span> ' : ''}${esc(x.map || '')}</span><span class="sa${x.side === 1 ? ' win' : ''}">${A.map(esc).join(' · ') || '-'}</span><span class="vs mute">vs</span><span class="sb${x.side === 2 ? ' win' : ''}">${B.map(esc).join(' · ') || '-'}</span><span class="sres">${x.side ? `<b>${x.side === 1 ? '팀1' : '팀2'} 승</b>` : '<span class="mute">승자 없음</span>'}</span></div>`; }).join('')}</div>`;
  };
  const subRow = (s, actions) => `<div class="subwrap${openSubs.has(s.id) ? ' open' : ''}"><div class="subrow" data-exp="${s.id}" title="눌러서 세트 기록 보기" style="cursor:pointer;display:grid;grid-template-columns:64px minmax(0,1fr) 60px auto;gap:12px;align-items:center;background:var(--card2);border-radius:10px;padding:10px 14px;margin-top:8px">
    <span class="num mute small">${fmtD(s.match_date)}</span>
    <div style="min-width:0"><div style="font-weight:600;overflow:hidden;text-overflow:ellipsis">${title(s)}</div><div class="small mute">제출 ${esc(s.submitter)} · ${timeAgo(s.created_at)}${s.confirmed_by ? ` · 확인 ${esc(s.confirmed_by)}` : ''}${s.dispute_reason ? ` · 사유: ${esc(s.dispute_reason)}` : ''}</div></div>
    <b class="num" style="font-size:18px;text-align:center">${score(s)}<span class="sub-caret">${openSubs.has(s.id) ? '▴' : '▾'}</span></b>
    <div class="row">${actions || `<span class="tag ${ST[statusOf(s)][1]}">${ST[statusOf(s)][0]}</span>`}</div></div>${setDetail(s)}</div>`;

  el.innerHTML = `
  <div class="head"><div><div class="eyebrow">SUBMIT &amp; CONFIRM</div><h1 class="title">결과 제출 · 확인</h1>
    <div class="desc">관리자 승인 없이, 상대 팀 1명이 "맞아요"를 누르면 바로 반영됩니다 · ${C.AUTO_CONFIRM_HOURS}시간 안에 응답이 없으면 자동 반영 · 이의 제기 시에만 운영진 검토</div></div>
    ${isDemo ? '<span class="tag warn">시연 모드 · 이 브라우저에만 저장</span>' : ''}</div>
  <div class="stack">
  ${!me ? `<div class="note">결과를 제출·확인하려면 먼저 <b>내 선수</b>를 설정해 주세요. <button class="btn pri" data-setme style="margin-left:8px">내 선수 설정</button></div>` : ''}
  ${me ? `<section class="card"><h2>내가 확인할 결과 <span class="num" style="color:var(--acc2)">${toConfirm.length + fixConfirm.length}</span></h2>
    ${toConfirm.map(s => subRow(s, `<button class="btn blue" data-ok="${s.id}">맞아요</button><button class="btn" data-no="${s.id}">이의 제기</button>`)).join('')}
    ${fixConfirm.map(f => fixRow(f, `<button class="btn blue" data-ok="${f.id}">맞아요</button><button class="btn" data-no="${f.id}">이의 제기</button>`)).join('')}
    ${toConfirm.length + fixConfirm.length ? '' : '<div class="mute small">확인할 결과가 없습니다</div>'}</section>` : ''}
  ${regs.length ? `<section class="card"><h2>선수 등록 신청 <span class="mute">${app.isAdmin() ? '운영진 승인 필요' : '운영진 승인 대기 중'}</span></h2>${regs.map(r => { const p = r.sets.player; return `<div class="subrow" style="display:grid;grid-template-columns:minmax(0,1fr) auto;gap:12px;align-items:center;background:var(--card2);border-radius:10px;padding:10px 14px;margin-top:8px">
      <div><b>${esc(p.id)}</b> <span class="small mute">· ${esc(RACE_KO_[p.race] || p.race || '')} · ${esc(p.tier || '')}</span><div class="small mute">신청 ${esc(r.submitter)} · ${timeAgo(r.created_at)}</div></div>
      <div class="row">${app.isAdmin() ? `<button class="btn blue" data-regok="${r.id}">승인</button><button class="btn" data-regno="${r.id}">거절</button>` : '<span class="tag mute">승인 대기</span>'}</div></div>`; }).join('')}</section>` : ''}
  <section class="card" id="newForm"></section>
  ${mine.length ? `<section class="card"><h2>내가 제출한 결과</h2>${mine.map(s => subRow(s, s.status === 'pending' && !isConfirmed(s) ? (app.isAdmin() ? `<button class="btn blue" data-ok="${s.id}">운영진 승인</button>` : `<span class="tag mute">확인 대기</span>`) + `<button class="btn" data-cancel="${s.id}">취소</button>` : '')).join('')}</section>` : ''}
  ${myFixes.length ? `<section class="card"><h2>내가 올린 수정·삭제 요청</h2>${myFixes.map(f => fixRow(f, f.status === 'pending' && !isConfirmed(f) ? (app.isAdmin() ? `<button class="btn blue" data-ok="${f.id}">운영진 승인</button>` : `<span class="tag mute">확인 대기</span>`) + `<button class="btn" data-cancel="${f.id}">취소</button>` : '')).join('')}</section>` : ''}
  ${doneFixes.length ? `<section class="card"><h2>반영된 수정·삭제 <span class="mute">v2에 반영됨 · 운영진은 공식 DB에도 옮겨 주세요</span></h2>${doneFixes.map(f => fixRow(f)).join('')}</section>` : ''}
  ${others.length ? `<section class="card"><h2>최근 제출된 결과 <span class="mute">전체 공개</span></h2>${others.map(s => subRow(s, app.isAdmin() && s.status === 'pending' && !isConfirmed(s) ? `<span class="tag mute">확인 대기</span><button class="btn blue" data-ok="${s.id}">운영진 승인</button>` : '')).join('')}</section>` : ''}
  </div>`;

  const sm = el.querySelector('[data-setme]'); if (sm) sm.onclick = () => app.pickMe();
  el.querySelectorAll('[data-exp]').forEach(r => r.onclick = e => { if (e.target.closest('button,a')) return; const id = r.dataset.exp; openSubs.has(id) ? openSubs.delete(id) : openSubs.add(id); render(app, el, p); });
  el.querySelectorAll('[data-ok]').forEach(b => b.onclick = async () => {
    b.disabled = true;
    try { await store.update('submissions', b.dataset.ok, { status: 'confirmed', confirmed_by: me, confirmed_at: new Date().toISOString() }); app.toast('확인했습니다. 기록에 반영됩니다'); await app.reloadSubs(); }
    catch (e) { app.toast(e.message); b.disabled = false; }
  });
  el.querySelectorAll('[data-no]').forEach(b => b.onclick = () => app.modal(`<h3 id="modalTitle">이의 제기</h3><p class="mute small">어떤 부분이 다른지 적어 주세요. 운영진이 확인합니다.</p>
    <textarea id="dr" class="fld" style="width:100%" maxlength="300" placeholder="예: 2세트 승자가 반대예요"></textarea>
    <div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn" data-close>취소</button><button class="btn pri" id="drGo">이의 제기</button></div>`, m => {
      m.querySelector('#drGo').onclick = async () => {
        const reason = m.querySelector('#dr').value.trim(); if (!reason) return app.toast('사유를 적어 주세요');
        try { await store.update('submissions', b.dataset.no, { status: 'disputed', confirmed_by: me, dispute_reason: reason }); app.closeModal(); app.toast('이의 제기했습니다'); await app.reloadSubs(); } catch (e) { app.toast(e.message); }
      };
    }));
  el.querySelectorAll('[data-cancel]').forEach(b => b.onclick = async () => {
    if (!window.confirm('이 제출을 취소할까요?')) return;
    try { await store.update('submissions', b.dataset.cancel, { status: 'canceled' }); app.toast('취소했습니다'); await app.reloadSubs(); } catch (e) { app.toast(e.message); }
  });
  el.querySelectorAll('[data-regok]').forEach(b => b.onclick = async () => {
    if (!app.isAdmin()) return; b.disabled = true;
    try { await store.update('submissions', b.dataset.regok, { status: 'confirmed', confirmed_by: me, confirmed_at: new Date().toISOString() }); app.toast('승인했습니다. 선수 목록에 추가됩니다'); await app.reloadSubs(); }
    catch (e) { app.toast(e.message); b.disabled = false; }
  });
  el.querySelectorAll('[data-regno]').forEach(b => b.onclick = async () => {
    if (!app.isAdmin() || !window.confirm('이 등록 신청을 거절할까요?')) return; b.disabled = true;
    try { await store.update('submissions', b.dataset.regno, { status: 'canceled', confirmed_by: me, dispute_reason: '운영진 거절' }); app.toast('거절했습니다'); await app.reloadSubs(); }
    catch (e) { app.toast(e.message); b.disabled = false; }
  });
  renderForm(app, el.querySelector('#newForm'));
}

// 최근 프로리그(제출 대기·확정·공식) — "직전 경기 멤버 불러오기"용
// 팀 순서는 그 경기 개인전 세트 순서대로 (그래야 짝짓기가 그대로 재현됨)
function recentPros(app) {
  const ord = (roster, sets, k) => { const o = []; sets.forEach(x => { const p = x[k]; if (p && roster.includes(p) && !o.includes(p)) o.push(p); }); roster.forEach(p => { if (!o.includes(p)) o.push(p); }); return o; };
  const out = [], seen = new Set();
  const push = (date, t1, t2, sets, at) => {
    const key = date + '|' + [...t1].sort() + '|' + [...t2].sort(); if (seen.has(key) || !t1.length || !t2.length) return; seen.add(key);
    out.push({ date, at: at || '', t1: ord(t1, sets, 'p1'), t2: ord(t2, sets, 'p2') });
  };
  (app.allSubs || []).filter(x => x.kind === 'pro' && Array.isArray(x.sets) && x.status !== 'canceled' && x.status !== 'disputed')
    .forEach(x => push(x.match_date, x.team1 || [], x.team2 || [], x.sets, x.created_at));
  (app.matches || []).filter(m => m.kind === 'pro' && m.src !== 'submitted').forEach(m => push(m.date, m.t1, m.t2, m.sets.filter(x => x.kind === 'solo').map(x => ({ p1: x.p1, p2: x.p2 })), ''));
  return out.sort((a, b) => b.date.localeCompare(a.date) || b.at.localeCompare(a.at)).slice(0, 12);
}

function renderForm(app, box) {
  const d = draft;
  const ids = [...app.players.keys()].filter(x => !C.HIDE_IDS.includes(x)).sort((a, b) => a.localeCompare(b));
  const maps = (app.maps.length ? app.maps.map(m => m.map_name) : ['투혼', '폴리포이드', '폴스타', '녹아웃', '옥타곤', '애티튜드']);
  const teamMaps = ['2:2생컨', '2:2투혼', '3:3헌터', '3:3생컨', '4:4헌터'];
  const allMaps = [...new Set([...maps, ...teamMaps])];
  const eng = app.engine(app.method, 'all');
  const R = id => eng.R.get(id) ?? 1000;
  if (d.kind === 'solo') { d.t1 = d.t1.slice(0, 1); d.t2 = d.t2.slice(0, 1); if (!d.sets.length) d.sets = [{ type: 'solo', map: maps[0], p1: '', p2: '', side: 0 }]; d.sets = d.sets.slice(0, 1); d.sets[0].p1 = d.t1[0] || ''; d.sets[0].p2 = d.t2[0] || ''; }
  if (d.kind === 'team') { if (!d.sets.length) d.sets = [{ type: 'team', map: teamMaps[0], side: 0 }]; d.sets = d.sets.slice(0, 1); d.sets[0].type = 'team'; d.sets[0].t1 = d.t1; d.sets[0].t2 = d.t2; }
  if (d.kind === 'pro' && d.autoPair === true) pairUp(d, maps[0]);
  if (d.kind === 'pro' && !d.sets.length) d.sets = [{ type: 'solo', map: maps[0], p1: '', p2: '', side: 0 }];

  const chips = (team) => {
    const arr = d['t' + team];
    const max = d.kind === 'solo' ? 1 : d.kind === 'team' ? 4 : 8; // 프로리그는 팀당 최대 8명
    return `<div class="row pzone" data-zone="${team}" style="background:var(--bg);border:1px solid var(--line2);border-radius:8px;padding:6px;min-height:46px;gap:6px">
      ${arr.map((x, i) => `<span class="chip pchip" data-pc="${team}|${i}" title="끌어서 순서·팀 바꾸기">${d.kind === 'pro' ? `<span class="ord">${i + 1}</span>` : ''}<span class="pn">${esc(x)}</span><button type="button" class="px" data-rm="${team}|${esc(x)}" aria-label="${esc(x)} 빼기">✕</button></span>`).join('')}
      ${arr.length < max ? `<div class="psearch"><input class="fld" data-add="${team}" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="+ 선수 이름 입력 (예: Ve)" aria-label="팀 ${team} 선수 검색해서 추가"><div class="psug" data-sug="${team}" hidden></div></div>` : ''}
    </div>`;
  };
  const setRow = (s, i) => {
    const pick = side => `class="btn ${s.side === side ? 'blue' : ''}" data-win="${i}|${side}" style="width:100%"`;
    let A, B, e = 0.5;
    if (s.type === 'solo') {
      A = `<select class="fld" data-sp="${i}|p1" aria-label="팀1 선수" style="width:100%"><option value="">팀1 선수</option>${d.t1.map(x => `<option ${s.p1 === x ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select>`;
      B = `<select class="fld" data-sp="${i}|p2" aria-label="팀2 선수" style="width:100%"><option value="">팀2 선수</option>${d.t2.map(x => `<option ${s.p2 === x ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select>`;
      if (s.p1 && s.p2) e = soloOdds(app, app.method, eng, s.p1, s.p2, app.current.key).e;
    } else {
      const t1 = s.t1 || [], t2 = s.t2 || [];
      const n = teamSize(s.map);
      const tog = (team, arr) => `<div class="row" style="gap:4px">${d['t' + team].map(x => `<button type="button" class="chip ${arr.includes(x) ? 'on' : ''}" data-tt="${i}|t${team}|${esc(x)}" style="min-height:32px;padding:4px 10px">${arr.includes(x) ? '✓ ' : ''}${esc(x)}</button>`).join('') || '<span class="small mute">위 팀 칸에 선수를 먼저 넣으세요</span>'}<span class="small ${n && arr.length === n ? 'up' : 'mute'}" style="margin-left:4px">${n ? `${arr.length}/${n}명` : `${arr.length}명`}</span></div>`;
      A = d.kind === 'pro' ? tog(1, t1) : `<div class="small">${t1.map(esc).join(' · ') || '팀1'}</div>`;
      B = d.kind === 'pro' ? tog(2, t2) : `<div class="small">${t2.map(esc).join(' · ') || '팀2'}</div>`;
      if (t1.length && t2.length) e = expected(t1.reduce((a, x) => a + R(x), 0) / t1.length, t2.reduce((a, x) => a + R(x), 0) / t2.length);
    }
    return `<div class="fset" style="display:grid;grid-template-columns:28px 130px minmax(0,1fr) minmax(0,1fr) 120px 32px;gap:8px;align-items:center;padding:8px 0;border-top:1px solid var(--line)">
      <span class="num mute">${i + 1}</span>
      <div style="display:flex;flex-direction:column;gap:4px"><select class="fld" data-map="${i}" aria-label="맵">${(allMaps.includes(s.map) ? allMaps : [s.map, ...allMaps]).map(m => `<option ${s.map === m ? 'selected' : ''}>${esc(m)}</option>`).join('')}</select>${d.kind === 'pro' ? `<button type="button" class="chip ace-chip${s.ace ? ' on' : ''}" data-ace="${i}" aria-pressed="${!!s.ace}" title="에이스 결정전 세트로 표시">${s.ace ? '✓ ' : ''}에결</button>` : ''}</div>
      <div style="display:flex;flex-direction:column;gap:4px">${A}<button ${pick(1)}>팀1 승</button></div>
      <div style="display:flex;flex-direction:column;gap:4px">${B}<button ${pick(2)}>팀2 승</button></div>
      <span class="small mute">예상 ${Math.round(e * 100)}:${100 - Math.round(e * 100)}</span>
      ${d.kind === 'pro' && d.sets.length > 1 ? `<button class="btn" data-del="${i}" aria-label="세트 삭제" style="padding:4px;min-height:32px">✕</button>` : '<span></span>'}
    </div>`;
  };
  const w1 = d.sets.filter(s => s.side === 1).length, w2 = d.sets.filter(s => s.side === 2).length;
  // 풀세트: 마지막 세트 전 스코어가 N:N(N≥3)이면 에결 체크 안내
  const prev = d.sets.slice(0, -1), pw1 = prev.filter(s => s.side === 1).length, pw2 = prev.filter(s => s.side === 2).length;
  const aceHint = d.kind === 'pro' && d.sets.length >= 7 && pw1 === pw2 && pw1 >= 3 && !d.sets.some(s => s.ace);
  const errors = validate(d);
  const dup = findDup(app, d);

  box.innerHTML = `<h2>새 결과 입력</h2>
    <div class="row" style="margin-bottom:14px"><div class="seg">${[['pro', '프로리그'], ['solo', '개인전'], ['team', '팀전']].map(([k, l]) => `<button type="button" data-kind="${k}" class="${d.kind === k ? 'on' : ''}">${l}</button>`).join('')}</div>
      <label class="row small mute">날짜 <input type="date" class="fld" id="fDate" value="${d.date}" max="${todayKST()}"></label></div>
    ${d.kind === 'pro' ? (() => { const rp = recentPros(app); return rp.length ? `<div class="copybar"><span class="small" style="font-weight:600">🔁 묻고 더블?</span><select class="fld" id="fCopy" aria-label="최근 프로리그 멤버 불러오기"><option value="">최근 프로리그 멤버 불러오기…</option>${rp.map((x, i) => `<option value="${i}">${fmtD(x.date)} · ${esc(x.t1.join('·'))} vs ${esc(x.t2.join('·'))}</option>`).join('')}</select><span class="small mute">고르면 두 팀 멤버와 순서를 그대로 가져와요. 추가·삭제·드래그로 고친 뒤 승패만 누르면 끝.</span></div>` : ''; })() : ''}
    <div class="grid2" style="gap:12px"><div><div class="small mute" style="margin-bottom:6px">${d.kind === 'solo' ? '선수 1' : '팀 1'}</div>${chips(1)}</div><div><div class="small mute" style="margin-bottom:6px">${d.kind === 'solo' ? '선수 2' : '팀 2'}</div>${chips(2)}</div></div>
    ${d.kind === 'pro' ? `<div class="pairbar">${d.autoPair === true
      ? `<span class="tag ok">자동 짝짓기 켜짐</span><span class="small mute">팀1·팀2에 넣은 <b>순서대로</b> 개인전 세트가 만들어져요 (1번 vs 1번, 2번 vs 2번 …). 선수 칩을 <b>끌어서</b> 순서를 바꿀 수 있어요. 승패만 눌러 주세요.</span>`
      : `<span class="tag mute">자동 짝짓기 꺼짐</span><span class="small mute">세트 선수를 직접 바꿔서 자동 짝짓기를 멈췄어요.</span><button type="button" class="btn small" data-repair>⇄ 넣은 순서대로 다시 짝짓기</button>`}</div>` : ''}
    <div style="margin-top:14px">${d.sets.map(setRow).join('')}</div>
    ${aceHint ? `<div class="note" style="margin-top:8px">${pw1}:${pw2} 다음 마지막 세트예요. 에이스 결정전이면 ${d.sets.length}세트의 <b>에결</b> 버튼을 눌러 주세요.</div>` : ''}
    ${d.kind === 'pro' ? `<div class="row" style="margin-top:8px"><button class="btn" data-addset="solo">+ 개인전 세트</button><button class="btn" data-addset="team">+ 팀전 세트</button></div>` : ''}
    <div class="row" style="justify-content:space-between;margin-top:16px;border-top:1px solid var(--line);padding-top:14px">
      <div class="row"><span class="mute small">스코어 자동 계산</span><b class="num" style="font-size:26px">${w1} : ${w2}</b></div>
      <div class="row"><label class="sr" for="fConf">확인할 사람</label><select id="fConf" class="fld"><option value="">상대 팀 아무나 확인</option>${(d.t2.includes(app.me) ? d.t1 : d.t2).map(x => `<option ${d.confirmer === x ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select>
      ${app.me ? `<button class="btn pri" id="fGo" ${errors.length ? 'disabled' : ''}>제출하기</button>` : `<button class="btn pri" id="fMe" type="button">👤 내 선수 먼저 설정</button>`}</div>
    </div>
    ${!app.me ? `<div class="warnbox" style="margin-top:12px"><b>제출하려면 '내 선수'가 설정돼 있어야 해요.</b> 이 기기(브라우저)에 내 선수가 저장돼 있지 않아요. 카톡 안 브라우저 ↔ 크롬처럼 <b>브라우저가 바뀌면</b> 설정이 따로라서 풀려 보일 수 있어요. 위 버튼으로 설정하면 입력한 내용은 그대로 남아요.</div>` : ''}
    ${dup ? `<div class="warnbox" style="margin-top:12px"><b>같은 날 비슷한 기록이 이미 있습니다.</b> ${esc(dup)} 다른 경기라면 그대로 제출하세요.</div>` : ''}
    ${errors.length ? `<div class="warnbox" style="margin-top:10px"><b>제출 버튼이 꺼진 이유</b><ul style="margin:6px 0 0 18px;padding:0">${errors.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}
    ${app.me && !d.t1.includes(app.me) && !d.t2.includes(app.me) && (d.t1.length || d.t2.length) ? `<div class="small" style="color:var(--warn);margin-top:6px">본인(${esc(app.me)})이 출전하지 않은 경기도 제출할 수 있지만, 확인은 두 팀 중 한 명이 해야 합니다.</div>` : ''}`;

  const rerender = () => renderForm(app, box);
  box.querySelectorAll('[data-kind]').forEach(b => b.onclick = () => { const k = b.dataset.kind; draft = { ...newDraft(), kind: k, date: d.date, t1: d.t1.slice(0, k === 'solo' ? 1 : k === 'team' ? 4 : 8), t2: d.t2.slice(0, k === 'solo' ? 1 : k === 'team' ? 4 : 8) }; rerender(); });
  box.querySelector('#fDate').onchange = e => { d.date = e.target.value; rerender(); };
  // 선수 칩 드래그앤드롭: 같은 팀 안에서 순서 바꾸기 + 다른 팀으로 옮기기 (마우스·터치 모두)
  box.querySelectorAll('.pchip').forEach(ch => ch.onpointerdown = e => {
    if (e.target.closest('[data-rm]') || e.button > 0) return;
    const [t0, i0s] = ch.dataset.pc.split('|'), i0 = +i0s, sx = e.clientX, sy = e.clientY;
    let drag = false, ghost = null, target = null;
    const clear = () => box.querySelectorAll('.drop-before,.drop-end').forEach(x => x.classList.remove('drop-before', 'drop-end'));
    const move = ev => {
      if (!drag) {
        if (Math.hypot(ev.clientX - sx, ev.clientY - sy) < 6) return;
        drag = true; ghost = ch.cloneNode(true); ghost.classList.add('pghost'); document.body.appendChild(ghost); ch.classList.add('pdragging');
      }
      ev.preventDefault();
      ghost.style.left = ev.clientX + 'px'; ghost.style.top = ev.clientY + 'px';
      clear(); target = null;
      const el = document.elementFromPoint(ev.clientX, ev.clientY), zone = el && el.closest('[data-zone]');
      if (!zone || !box.contains(zone)) return;
      const t = zone.dataset.zone, list = [...zone.querySelectorAll('.pchip')].filter(c => c !== ch);
      let before = list.find(c => { const r = c.getBoundingClientRect(); return ev.clientY < r.top || (ev.clientY <= r.bottom && ev.clientX < r.left + r.width / 2); });
      if (before) { before.classList.add('drop-before'); target = { t, idx: +before.dataset.pc.split('|')[1] }; }
      else { zone.classList.add('drop-end'); target = { t, idx: d['t' + t].length }; }
    };
    const up = () => {
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
      if (!drag) return;
      ghost.remove(); ch.classList.remove('pdragging'); clear();
      if (!target) return;
      const id = d['t' + t0][i0], max = d.kind === 'solo' ? 1 : d.kind === 'team' ? 4 : 8;
      if (target.t !== t0 && d['t' + target.t].length >= max) return app.toast(`팀 ${target.t}이 가득 찼어요 (최대 ${max}명)`);
      d['t' + t0].splice(i0, 1);
      let idx = target.idx; if (target.t === t0 && idx > i0) idx--;
      d['t' + target.t].splice(idx, 0, id);
      if (target.t !== t0) d.sets.forEach(s => { if (s.p1 === id || s.p2 === id) { s.p1 = s.p1 === id ? '' : s.p1; s.p2 = s.p2 === id ? '' : s.p2; } if (s.t1) s.t1 = s.t1.filter(x => x !== id); if (s.t2) s.t2 = s.t2.filter(x => x !== id); });
      if (d.kind === 'pro') d.autoPair = true; // 순서를 바꿨으니 바뀐 순서대로 다시 짝짓기
      rerender();
    };
    window.addEventListener('pointermove', move, { passive: false }); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  });
  box.querySelectorAll('[data-add]').forEach(inp => {
    const team = inp.dataset.add, sug = box.querySelector(`[data-sug="${team}"]`);
    const pool = () => ids.filter(x => !d.t1.includes(x) && !d.t2.includes(x));
    let hi = 0, shown = [];
    const add = id => { if (id === '__new') return app.registerPlayer(nid => { if (app.players.has(nid)) d['t' + team].push(nid); focusTeam = team; rerender(); }); d['t' + team].push(id); focusTeam = team; rerender(); };
    const draw = () => {
      const q = inp.value.trim().toLowerCase();
      const all = pool();
      shown = !q ? all : [...all.filter(x => x.toLowerCase().startsWith(q)), ...all.filter(x => !x.toLowerCase().startsWith(q) && x.toLowerCase().includes(q))];
      hi = Math.min(hi, Math.max(shown.length - 1, 0));
      sug.innerHTML = shown.map((x, i) => { const k = x.toLowerCase().indexOf(q); const label = q && k >= 0 ? esc(x.slice(0, k)) + '<b>' + esc(x.slice(k, k + q.length)) + '</b>' + esc(x.slice(k + q.length)) : esc(x); return `<button type="button" class="psug-i${i === hi ? ' on' : ''}" data-pick="${esc(x)}">${label}</button>`; }).join('')
        + (q && !shown.length ? `<div class="psug-empty">"${esc(inp.value.trim())}" 선수가 없어요</div>` : '')
        + `<button type="button" class="psug-i psug-new" data-pick="__new">＋ 목록에 없는 선수 등록 신청…</button>`;
      sug.hidden = false;
      sug.querySelectorAll('[data-pick]').forEach(b => b.onmousedown = e => { e.preventDefault(); add(b.dataset.pick); });
    };
    inp.oninput = () => { hi = 0; draw(); };
    inp.onclick = draw; // 직접 누르면 전체 목록, 추가 후 자동 포커스 땐 목록을 띄우지 않음
    inp.onblur = () => setTimeout(() => { sug.hidden = true; }, 120);
    inp.onkeydown = e => {
      if (e.isComposing) return;
      if (e.key === 'ArrowDown') { e.preventDefault(); hi = Math.min(hi + 1, shown.length - 1); draw(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); hi = Math.max(hi - 1, 0); draw(); }
      else if (e.key === 'Enter') { e.preventDefault(); if (shown[hi]) add(shown[hi]); }
      else if (e.key === 'Escape') { sug.hidden = true; inp.blur(); }
    };
  });
  if (focusTeam) { const fi = box.querySelector(`[data-add="${focusTeam}"]`); focusTeam = null; if (fi) fi.focus(); }
  box.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { const [t, id] = b.dataset.rm.split('|'); d['t' + t] = d['t' + t].filter(x => x !== id); d.sets.forEach(s => { if (s.p1 === id) s.p1 = ''; if (s.p2 === id) s.p2 = ''; if (s.t1) s.t1 = s.t1.filter(x => x !== id); if (s.t2) s.t2 = s.t2.filter(x => x !== id); }); rerender(); });
  box.querySelectorAll('[data-map]').forEach(s => s.onchange = () => { const st = d.sets[+s.dataset.map]; st.map = s.value; if (d.kind !== 'solo') fitSet(d, st); rerender(); });
  box.querySelectorAll('[data-sp]').forEach(s => s.onchange = () => { const [i, k] = s.dataset.sp.split('|'); d.sets[+i][k] = s.value; if (!d.sets[+i].extra) d.autoPair = false; rerender(); });
  const rp = box.querySelector('[data-repair]'); if (rp) rp.onclick = () => { d.autoPair = true; rerender(); };
  box.querySelectorAll('[data-tt]').forEach(b => b.onclick = () => {
    const [i, k, id] = b.dataset.tt.split('|'); const st = d.sets[+i]; const arr = st[k] || []; const n = teamSize(st.map);
    if (arr.includes(id)) st[k] = arr.filter(x => x !== id);
    else if (n && arr.length >= n) { if (n === 1) st[k] = [id]; else return app.toast(`${st.map}은 팀당 ${n}명이에요. 먼저 한 명을 빼 주세요`); }
    else st[k] = [...arr, id];
    rerender();
  });
  box.querySelectorAll('[data-ace]').forEach(b => b.onclick = () => { const i = +b.dataset.ace, on = !d.sets[i].ace; d.sets.forEach(s => { s.ace = false; }); d.sets[i].ace = on; rerender(); });
  box.querySelectorAll('[data-win]').forEach(b => b.onclick = () => { const [i, side] = b.dataset.win.split('|'); d.sets[+i].side = +side; rerender(); });
  box.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { if (d.sets[+b.dataset.del].type === 'solo' && !d.sets[+b.dataset.del].extra) d.autoPair = false; d.sets.splice(+b.dataset.del, 1); rerender(); });
  box.querySelectorAll('[data-addset]').forEach(b => b.onclick = () => { const t = b.dataset.addset; const st = t === 'solo' ? { type: 'solo', map: maps[0], p1: '', p2: '', side: 0, extra: true } : { type: 'team', map: teamMaps.find(m => teamSize(m) === Math.min(d.t1.length, d.t2.length)) || teamMaps[0], t1: [], t2: [], side: 0 }; if (t === 'team') fitSet(d, st); d.sets.push(st); rerender(); });
  const cp = box.querySelector('#fCopy');
  if (cp) cp.onchange = () => { const x = recentPros(app)[+cp.value]; if (!x) return; d.t1 = x.t1.slice(0, 8); d.t2 = x.t2.slice(0, 8); d.sets = []; d.autoPair = true; d.confirmer = ''; rerender(); app.toast(`${fmtD(x.date)} 경기 멤버를 불러왔어요`); };
  box.querySelector('#fConf').onchange = e => { d.confirmer = e.target.value; };
  const fMe = box.querySelector('#fMe'); if (fMe) fMe.onclick = () => app.pickMe();
  if (fMe) return;
  box.querySelector('#fGo').onclick = async () => {
    const btn = box.querySelector('#fGo'); btn.disabled = true;
    const sets = d.sets.map(s => s.type === 'solo' ? { map: s.map, p1: s.p1, p2: s.p2, winner: s.side === 1 ? s.p1 : s.p2, side: s.side, ...(s.ace ? { ace: true } : {}) } : { map: s.map, t1: s.t1, t2: s.t2, side: s.side, ...(s.ace ? { ace: true } : {}) });
    try {
      const row = await store.insert('submissions', { match_date: d.date, kind: d.kind, team1: d.t1, team2: d.t2, sets, submitter: app.me, confirmer: d.confirmer || null, status: 'pending' });
      const admin = app.isAdmin();
      if (admin) await store.update('submissions', row.id, { status: 'confirmed', confirmed_by: app.me, confirmed_at: new Date().toISOString() });
      draft = null; app.toast(admin ? '운영진 제출이라 바로 반영했어요' : '제출했습니다. 상대 팀 확인을 기다립니다'); await app.reloadSubs();
    } catch (e) { app.toast(e.message); btn.disabled = false; }
  };
}

function validate(d) {
  const e = [];
  if (!d.date) e.push('날짜를 고르세요');
  if (!d.t1.length || !d.t2.length) e.push('양쪽 선수를 넣으세요');
  d.sets.forEach((s, i) => {
    if (s.type === 'solo' && (!s.p1 || !s.p2)) e.push(`${i + 1}세트 선수를 고르세요`);
    const n = teamSize(s.map);
    if (s.type === 'team' && (!(s.t1 || []).length || !(s.t2 || []).length)) e.push(`${i + 1}세트 출전 선수를 고르세요`);
    else if (s.type === 'team' && n && ((s.t1 || []).length !== n || (s.t2 || []).length !== n)) e.push(`${i + 1}세트(${s.map})는 팀당 ${n}명씩 고르세요`);
  });
  const nw = d.sets.map((s, i) => s.side ? 0 : i + 1).filter(Boolean);
  if (nw.length) e.push(`승자를 안 누른 세트: ${nw.join(', ')}세트 ('팀1 승'/'팀2 승' 눌러 주세요)`);
  return e;
}

function findDup(app, d) {
  if (!d.t1.length || !d.t2.length) return '';
  const ps = new Set([...d.t1, ...d.t2]);
  const off = app.matches.find(m => m.date === d.date && (m.kind === 'pro' ? [...m.t1, ...m.t2] : m.kind === 'solo' ? [m.p1, m.p2] : [...m.t1, ...m.t2]).filter(x => ps.has(x)).length >= Math.min(ps.size, 2) && (d.kind !== 'pro' || m.kind === 'pro'));
  if (off) return `${fmtD(d.date)} 공식 기록에 같은 선수들의 ${off.kind === 'pro' ? '프로리그' : '경기'}가 있습니다.`;
  const sub = app.subs.find(s => s.match_date === d.date && s.status !== 'canceled' && [...s.team1, ...s.team2].filter(x => ps.has(x)).length >= Math.min(ps.size, 2));
  if (sub) return `${esc(sub.submitter)}님이 ${timeAgo(sub.created_at)} 비슷한 결과를 제출했습니다.`;
  return '';
}
