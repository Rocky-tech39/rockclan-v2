import { esc, C, TIERS, timeAgo, raceLabel, RACE_KO } from './util.js?v=20270101o';
import { store, auth, admin } from './store.js?v=20270101o';
import { setsHtml, isMember } from './v-join.js?v=20270101o';

// 운영진 전용: 공용 운영진 계정 로그인 + 클랜원 관리(추가·말소·이름·종족·티어)
const RACES = [['Protoss', '프로토스'], ['Terran', '테란'], ['Zerg', '저그'], ['Random', '랜덤']];
let q = '', showHidden = false;

// 가입·배치 카드: 접수 → 배치 시작 → 결과를 보고 티어 확정. 처리된 신청은 삭제 가능
function joinCard(app) {
  const all = app.joins || [], by = st => all.filter(j => j.status === st), wait = by('pending'), test = by('testing'), past = all.filter(j => ['approved', 'rejected'].includes(j.status));
  const row = j => {
    const open = ['pending', 'testing'].includes(j.status), ts = app.placement.testers.filter(t => t.request_id === j.id), sets = app.placement.sets.filter(x => x.request_id === j.id);
    return `<div class="join-row" data-join="${esc(j.id)}">
    <div><b>${esc(j.game_id)}</b> ${raceLabel(j.race)}${open && isMember(app, j.game_id) ? ' <span class="tag info">재배치</span>' : ''} <span class="small mute">· 카톡 ${esc(j.contact)} · ${timeAgo(j.created_at)}</span>
      <div>${esc(j.main_type)} · ${esc(j.ladder)} · ${esc(j.play_time)}</div>${j.source ? `<div class="small mute">가입 경로: ${esc(j.source)}</div>` : ''}${j.message ? `<div class="mute join-msg">${esc(j.message)}</div>` : ''}
      ${j.status === 'testing' ? `<div class="pl-part">테스터 ${ts.map(t => `<button class="chip" data-tdel="${esc(t.id)}" title="누르면 테스터에서 빼요">${esc(t.tester)} ✕</button>`).join(' ') || '<span class="mute small">아직 없어요</span>'}</div><div class="pl-part">${setsHtml(sets, true)}</div>` : ''}</div>
    <div class="row">${open
      ? `${j.status === 'pending' ? '<button class="btn pri small" data-jtest>배치 시작</button>' : ''}<select class="fld" data-jt aria-label="${esc(j.game_id)} 시작 티어"><option value="">시작 티어</option>${TIERS.map(t => `<option>${t}</option>`).join('')}</select><button class="btn ${j.status === 'testing' ? 'pri ' : ''}small" data-jok>티어 확정</button><button class="btn small" data-jno>거절</button>`
      : `<span class="small mute">${j.status === 'approved' ? esc(j.tier) : '거절'} · ${esc(j.handled_by || '')}</span>${j.status === 'approved' ? '<button class="btn small" data-jcopy>공지문 복사</button>' : ''}<button class="btn small" data-jdel>삭제</button>`}</div></div>`;
  };
  if (app.joinsError) return `<div class="card"><h2>📨 가입 신청·티어 배치</h2><div class="warnbox">가입 신청을 불러오지 못했어요. ${esc(app.joinsError)}</div></div>`;
  return `<div class="card"><h2>📨 가입 신청 <span class="mute">대기 ${wait.length}건 · 배치를 시작하면 테스터를 구할 수 있게 연락처를 뺀 내용이 공개돼요</span></h2>${wait.map(row).join('') || '<div class="mute small">대기 중인 신청이 없어요</div>'}</div>
    <div class="card"><h2>🎯 배치 진행 <span class="mute">${test.length}명 · 티어를 확정하면 명단에 추가되고 결과가 공개돼요</span></h2>${test.map(row).join('') || '<div class="mute small">배치 중인 분이 없어요</div>'}
    ${past.length ? `<details style="margin-top:12px"><summary class="small mute">처리한 신청 ${past.length}건</summary>${past.map(row).join('')}</details>` : ''}</div>`;
}

export async function render(app, el) {
  const head = `<div class="head"><div><div class="eyebrow">ADMIN</div><h1 class="title">운영진</h1>
    <div class="desc">운영진 공용 계정으로 로그인하면 가입 신청과 티어 배치, 클랜원 관리, 의견 게시판 글 수정·삭제를 할 수 있어요.</div></div></div>`;

  if (!auth.loggedIn) {
    el.innerHTML = head + `<div class="card" style="max-width:440px">
      <h2>🔐 운영진 로그인</h2>
      <form id="lf" class="stack" style="gap:10px;margin-top:0">
        <label class="small mute">이메일<input class="fld" id="le" type="email" autocomplete="username" required style="width:100%;margin-top:4px"></label>
        <label class="small mute">비밀번호<input class="fld" id="lp" type="password" autocomplete="current-password" required style="width:100%;margin-top:4px"></label>
        <button class="btn pri" id="lg" type="submit">로그인</button>
        <div class="small mute">운영진 공용 계정 정보는 운영진방에서 확인하세요. 한 번 로그인하면 이 기기에서 계속 유지돼요.</div>
      </form></div>`;
    el.querySelector('#lf').onsubmit = async e => {
      e.preventDefault(); const b = el.querySelector('#lg'); b.disabled = true;
      try { await auth.login(el.querySelector('#le').value.trim(), el.querySelector('#lp').value); app.toast('운영진으로 로그인했어요'); app.rerender(); }
      catch (err) { app.toast(err.message.includes('Invalid') ? '이메일이나 비밀번호가 맞지 않아요' : err.message); b.disabled = false; }
    };
    return;
  }

  await app.loadJoins();
  const ids = new Set([...app.players.keys()]);
  const meta = new Map((app.meta || []).map(m => [(app.rename && app.rename[m.id]) || m.id, m]));
  const rows = [...ids].map(id => ({ id, p: app.players.get(id), hidden: C.HIDE_IDS.includes(id), m: meta.get(id) }))
    .filter(r => (showHidden || !r.hidden) && (!q || r.id.toLowerCase().includes(q.toLowerCase())))
    .sort((a, b) => a.hidden - b.hidden || a.id.localeCompare(b.id));
  const worker = auth.worker;

  el.innerHTML = head + `<div class="stack">
    <div class="card"><div class="row" style="justify-content:space-between">
      <div class="row"><span class="tag ok">로그인됨</span><span class="small mute">${esc(auth.session.email || '운영진 계정')}</span></div>
      <div class="row"><label class="small mute">작업자</label><select class="fld" id="aw" style="min-height:36px"><option value="">누가 작업하나요?</option>${(C.ADMINS || []).map(a => `<option ${a === worker ? 'selected' : ''}>${esc(a)}</option>`).join('')}</select>
      <button class="btn small" id="alo">로그아웃</button></div></div>
      ${worker ? '' : '<div class="note" style="margin-top:10px">작업자를 골라 주세요. 바꾼 내용에 작업자 이름이 남아요.</div>'}</div>

    ${joinCard(app)}

    <div class="card"><h2>👥 클랜원 관리 <span class="mute">이름 변경은 예전 기록까지 새 이름으로 이어져요 · 말소는 목록·랭킹에서만 빠지고 기록은 그대로</span></h2>
      <div class="row" style="margin-bottom:10px"><input class="fld" id="aq" placeholder="선수 검색" value="${esc(q)}" style="min-height:36px"><label class="row small mute" style="gap:6px"><input type="checkbox" id="ah" ${showHidden ? 'checked' : ''}> 말소된 선수도 보기</label></div>
      <div class="adm-add"><b class="small">+ 새 클랜원</b><input class="fld" id="nid" placeholder="아이디 (게임 닉네임)"><select class="fld" id="nrace">${RACES.map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}</select><select class="fld" id="ntier">${TIERS.map(t => `<option ${t === 'Silver' ? 'selected' : ''}>${t}</option>`).join('')}</select><button class="btn pri small" id="nadd">추가</button></div>
      <div class="adm-list">${rows.map(r => `<div class="adm-row ${r.hidden ? 'off' : ''}" data-id="${esc(r.id)}">
        <div class="adm-id"><b>${esc(r.id)}</b>${r.m && r.m.id !== r.id ? `<span class="small mute">원래 ${esc(r.m.id)}</span>` : ''}${r.hidden ? '<span class="tag mute">말소</span>' : ''}${r.p && r.p.isNew ? '<span class="tag info">신규</span>' : ''}${r.m && r.m.updated_by ? `<span class="small mute">· ${esc(r.m.updated_by)} ${timeAgo(r.m.updated_at)}</span>` : ''}</div>
        <select class="fld" data-k="race">${RACES.map(([v, l]) => `<option value="${v}" ${r.p && r.p.race === v ? 'selected' : ''}>${l}</option>`).join('')}</select>
        <select class="fld" data-k="tier">${TIERS.map(t => `<option ${r.p && r.p.tier === t ? 'selected' : ''}>${t}</option>`).join('')}</select>
        <input class="fld" data-k="name" placeholder="새 이름으로 변경" value="">
        <div class="row" style="gap:6px"><button class="btn small" data-save>저장</button><button class="btn small" data-hide>${r.hidden ? '말소 취소' : '말소'}</button></div>
      </div>`).join('') || '<div class="mute small">검색 결과가 없어요</div>'}</div>
    </div>

    <div class="card"><h2>💬 의견 게시판 관리</h2><div class="small mute">로그인한 상태로 <a href="#/board">의견 게시판</a>에 가면 모든 글에 <b>수정·삭제</b>, 댓글에 <b>삭제</b> 버튼이 보여요.</div></div>
  </div>`;

  const need = () => { if (!auth.worker) { app.toast('먼저 작업자를 골라 주세요'); return false; } return true; };
  const reload = () => { app.toast('저장했어요. 반영을 위해 새로고침할게요'); setTimeout(() => location.reload(), 700); };
  const origId = id => { for (const m of app.meta || []) if (((app.rename && app.rename[m.id]) || m.id) === id) return m.id; return id; };
  el.querySelectorAll('[data-join]').forEach(row => {
    const j = app.joins.find(x => x.id === row.dataset.join);
    const on = (s, f) => row.querySelectorAll(s).forEach(b => b.onclick = async () => { b.disabled = true; try { await f(b); } catch (e) { app.toast(e.message); } b.disabled = false; });
    const mark = (status, more) => admin.update('join_requests', j.id, { status, handled_by: auth.worker, handled_at: new Date().toISOString(), ...more });
    on('[data-jtest]', async () => { if (!need()) return; await mark('testing'); app.toast(`${j.game_id} 님 배치를 시작했어요`); app.rerender(); });
    on('[data-jok]', async () => {
      if (!need()) return;
      const tier = row.querySelector('[data-jt]').value; if (!tier) return app.toast('시작 티어를 골라 주세요');
      const same = [...ids].find(x => x.toLowerCase() === j.game_id.toLowerCase());
      if (same && !confirm(`${same}은(는) 이미 명단에 있는 아이디예요. 재배치를 신청했거나 같은 사람이 돌아온 거라면 확인을 눌러 주세요.\n종족과 티어가 신청 내용으로 바뀌고, 말소 상태면 풀려요.`)) return;
      if (!app.placement.sets.some(x => x.request_id === j.id) && !confirm(`${j.game_id} 님은 올라온 배치 경기가 없어요. 경기 없이 ${tier}(으)로 확정할까요?`)) return;
      await admin.upsert('players_meta', { id: same ? origId(same) : j.game_id, ...(same ? { unhide: true } : { added: true }), hidden: false, race: j.race, tier, updated_by: auth.worker, updated_at: new Date().toISOString() });
      await mark('approved', { tier }); reload();
    });
    on('[data-jno]', async () => { if (!need() || !confirm(`${j.game_id} 님의 신청을 거절할까요?`)) return; await mark('rejected'); app.rerender(); });
    on('[data-jdel]', async () => { if (!confirm(`${j.game_id} 님의 신청 내용과 배치 경기를 완전히 지울까요? 명단에는 영향이 없어요.`)) return; await admin.remove('join_requests', `id=eq.${encodeURIComponent(j.id)}`); app.rerender(); });
    on('[data-tdel]', async b => { if (!confirm('이 테스터를 뺄까요?')) return; await admin.remove('placement_testers', `id=eq.${encodeURIComponent(b.dataset.tdel)}`); app.rerender(); });
    on('[data-sdel]', async b => { if (!confirm('이 세트 기록을 지울까요?')) return; await admin.remove('placement_sets', `id=eq.${encodeURIComponent(b.dataset.sdel)}`); app.rerender(); });
    on('[data-jcopy]', async () => {
      const sets = app.placement.sets.filter(x => x.request_id === j.id), w = sets.filter(x => x.applicant_won).length;
      await navigator.clipboard.writeText(`[티어 배치 결과] ${j.game_id} (${RACE_KO[j.race]}) → ${j.tier}${sets.length ? `\n배치 경기 ${w}승 ${sets.length - w}패` : ''}`); app.toast('공지문을 복사했어요');
    });
  });
  el.querySelector('#aw').onchange = e => { auth.worker = e.target.value; app.rerender(); };
  el.querySelector('#alo').onclick = () => { auth.logout(); app.toast('로그아웃했어요'); app.rerender(); };
  el.querySelector('#aq').oninput = e => { q = e.target.value; clearTimeout(render._t); render._t = setTimeout(() => { app.rerender(); const i = document.querySelector('#aq'); if (i) { i.focus(); i.setSelectionRange(q.length, q.length); } }, 250); };
  el.querySelector('#ah').onchange = e => { showHidden = e.target.checked; app.rerender(); };
  el.querySelector('#nadd').onclick = async () => {
    if (!need()) return; const id = el.querySelector('#nid').value.trim();
    if (!id) return app.toast('아이디를 입력해 주세요'); if (ids.has(id)) return app.toast('이미 있는 아이디예요');
    try { await admin.upsert('players_meta', { id, added: true, race: el.querySelector('#nrace').value, tier: el.querySelector('#ntier').value, hidden: false, updated_by: auth.worker, updated_at: new Date().toISOString() }); reload(); } catch (e) { app.toast(e.message); }
  };
  el.querySelectorAll('.adm-row').forEach(row => {
    const id = row.dataset.id, base = origId(id);
    row.querySelector('[data-save]').onclick = async () => {
      if (!need()) return;
      const name = row.querySelector('[data-k="name"]').value.trim();
      if (name && name !== id && ids.has(name)) return app.toast(`${name}은(는) 이미 있는 아이디예요`);
      if (name && !confirm(`${id} → ${name}\n이름을 바꾸면 예전 기록도 모두 ${name}(으)로 보여요. 바꿀까요?`)) return;
      const patch = { id: base, hidden: C.HIDE_IDS.includes(id), race: row.querySelector('[data-k="race"]').value, tier: row.querySelector('[data-k="tier"]').value, updated_by: auth.worker, updated_at: new Date().toISOString() };
      if (name && name !== id) patch.display_name = name;
      try { await admin.upsert('players_meta', patch); reload(); } catch (e) { app.toast(e.message); }
    };
    row.querySelector('[data-hide]').onclick = async () => {
      if (!need()) return; const hid = C.HIDE_IDS.includes(id);
      if (!hid && !confirm(`${id}을(를) 말소할까요? 목록·랭킹에서 빠지고 지난 경기 기록은 그대로 남아요.`)) return;
      try { await admin.upsert('players_meta', { id: base, hidden: !hid, unhide: hid, updated_by: auth.worker, updated_at: new Date().toISOString() }); reload(); } catch (e) { app.toast(e.message); }
    };
  });
}
