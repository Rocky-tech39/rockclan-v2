import { esc, raceLabel, tierBadge, timeAgo, C } from './util.js?v=20270101m';
import { store, applyJoin } from './store.js?v=20270101m';

// 가입과 티어 배치를 신청서 하나로 받음. 이미 명단에 있는 아이디로 내면 티어 재배치 신청으로 봄
// 신청서 원본은 운영진 로그인으로만 읽힘. 배치가 시작되면 연락처·메모를 뺀 항목만 placement_board로 공개됨
const KAKAO = 'https://open.kakao.com/o/g86uMcPh';
const RACES = ['Protoss', 'Terran', 'Zerg', 'Random'];
const TYPES = ['개인전', '팀플', '둘 다'];
const SOURCES = ['지인 소개', '네이버 검색', '구글 검색', '네이버 카페', '카카오톡 오픈채팅', '스타크래프트 인벤', '디시인사이드', '와이고수', '에펨코리아', '블리자드 포럼', 'SOOP 방송', '유튜브', '배틀넷 채널·게임 중'];
let done = null; // 방금 낸 신청 { id, re }

// 명단에 있는(말소되지 않은) 클랜원인지
export const isMember = (app, id) => [...app.players.keys()].some(x => x.toLowerCase() === id.toLowerCase() && !C.HIDE_IDS.includes(x));

export async function render(app, el, params) {
  const tab = params && params.get('tab') === 'placement' ? 'placement' : 'apply';
  el.innerHTML = `<div class="head"><div><div class="eyebrow">JOIN</div><h1 class="title">${tab === 'apply' ? '가입·티어 배치 신청' : '배치 진행'}</h1>
    <div class="desc">${tab === 'apply' ? '신청서 하나로 가입과 티어 배치가 함께 접수돼요. 테스터와 몇 판 해 보고 시작 티어를 정해요.' : '신청한 분과 붙어 볼 테스터를 구하고, 경기 결과를 남기면 운영진이 보고 티어를 정해요.'}</div></div>
    <div class="seg"><button type="button" data-tab="apply" class="${tab === 'apply' ? 'on' : ''}">신청하기</button><button type="button" data-tab="placement" class="${tab === 'placement' ? 'on' : ''}">배치 진행</button></div></div><div id="jBody"></div>`;
  el.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { location.hash = b.dataset.tab === 'apply' ? '#/join' : '#/join?tab=placement'; });
  const body = el.querySelector('#jBody');
  return tab === 'apply' ? form(app, body) : placement(app, body);
}

function form(app, el) {
  if (done) {
    el.innerHTML = `<div class="card join-card" role="status"><h2>${esc(done.id)} 님, ${done.re ? '티어 재배치' : '가입과 티어 배치'} 신청이 접수됐어요</h2>
      <ol class="join-steps"><li>오픈카톡에 들어와 <b>${done.re ? '티어 재배치 신청했어요' : '가입 신청했어요'}</b>라고 남겨 주세요.</li><li>운영진이 배치를 시작하면 테스터가 정해져요.</li><li>몇 판 해 본 결과로 운영진이 ${done.re ? '새' : '시작'} 티어를 정해 알려 드려요.</li></ol>
      <div class="row"><a class="btn pri" href="${KAKAO}" target="_blank" rel="noopener">오픈카톡 들어가기</a><a class="btn" href="#/join?tab=placement">배치 진행 보기</a></div></div>`;
    done = null;
    return;
  }
  const chips = (name, list, label) => `<div class="row">${list.map(v => `<button type="button" class="chip" role="radio" aria-checked="false" data-${name}="${v}">${label(v)}</button>`).join('')}</div>`;
  el.innerHTML = `<form class="card join-card" id="jf" novalidate>
    <label class="lbl">배틀넷 아이디<input class="fld" id="jId" maxlength="20" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="게임에서 쓰는 아이디 그대로" aria-describedby="jRe"></label>
    <div class="note" id="jRe" role="status" hidden>이미 클랜원으로 등록된 아이디예요. 이대로 내면 <b>티어 재배치 신청</b>으로 접수돼요.</div>
    <div class="lbl" role="radiogroup" aria-label="종족"><span>종족</span>${chips('race', RACES, r => raceLabel(r))}</div>
    <div class="lbl" role="radiogroup" aria-label="주로 하는 경기"><span>주로 하는 경기</span>${chips('type', TYPES, esc)}</div>
    <label class="lbl">최고 래더 점수나 경력<input class="fld" id="jLadder" maxlength="100" autocomplete="off" placeholder="예: 래더 1600점, 또는 10년 쉬고 복귀"></label>
    <label class="lbl">접속하는 시간<input class="fld" id="jTime" maxlength="100" autocomplete="off" placeholder="예: 평일 저녁 9시 이후, 주말 오후"></label>
    <label class="lbl">오픈카톡 닉네임<input class="fld" id="jContact" maxlength="40" autocomplete="off" placeholder="오픈카톡에서 쓸 이름"></label>
    <label class="lbl">어떤 경로로 오셨나요? (선택)<select class="fld" id="jSource"><option value="">골라 주세요</option>${SOURCES.map(x => `<option>${x}</option>`).join('')}<option value="기타">기타 (직접 입력)</option></select></label>
    <label class="lbl" id="jEtcBox" hidden>기타 경로<input class="fld" id="jEtc" maxlength="90" autocomplete="off" placeholder="어디서 알게 되셨는지 적어 주세요"></label>
    <label class="lbl">목표나 하고 싶은 말 (선택)<textarea class="fld" id="jMsg" maxlength="500"></textarea></label>
    <div class="join-hp" aria-hidden="true"><label>비워 두세요<input id="jHp" tabindex="-1" autocomplete="off"></label></div>
    <div class="down small" id="jErr" role="alert"></div>
    <button class="btn pri" id="jGo" type="submit">신청하기</button>
    <div class="small mute">배치가 시작되면 테스터를 구하려고 <b>아이디, 종족, 주로 하는 경기, 래더, 접속 시간</b>이 이 사이트에 공개돼요. 오픈카톡 닉네임과 선택 항목은 운영진만 봐요. 실명과 전화번호는 적지 마세요.</div>
  </form>`;

  const $ = s => el.querySelector(s), val = s => $(s).value.trim(), pick = { race: '', type: '' };
  for (const k of ['race', 'type']) el.querySelectorAll(`[data-${k}]`).forEach(b => b.onclick = () => {
    pick[k] = b.dataset[k];
    el.querySelectorAll(`[data-${k}]`).forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); });
  });
  $('#jId').oninput = () => { $('#jRe').hidden = !isMember(app, val('#jId')); };
  $('#jSource').onchange = e => { const etc = e.target.value === '기타'; $('#jEtcBox').hidden = !etc; if (etc) $('#jEtc').focus(); };
  $('#jf').onsubmit = async e => {
    e.preventDefault();
    const row = { game_id: val('#jId'), race: pick.race, main_type: pick.type, ladder: val('#jLadder'), play_time: val('#jTime'), contact: val('#jContact'), source: val('#jSource') === '기타' ? `기타: ${val('#jEtc')}` : val('#jSource'), message: val('#jMsg') };
    const fail = (msg, sel) => { $('#jErr').textContent = msg; if (sel) $(sel).focus(); };
    if (row.game_id.length < 2 || /[\s,]/.test(row.game_id)) return fail('배틀넷 아이디를 띄어쓰기 없이 2자 이상 적어 주세요', '#jId');
    if (!row.race) return fail('종족을 골라 주세요', '[data-race]');
    if (!row.main_type) return fail('주로 하는 경기를 골라 주세요', '[data-type]');
    if (!row.ladder) return fail('래더 점수나 경력을 적어 주세요. 처음이면 "입문"이라고 적으면 돼요', '#jLadder');
    if (!row.play_time) return fail('테스터와 시간을 맞출 수 있게 접속하는 시간을 적어 주세요', '#jTime');
    if (!row.contact) return fail('운영진이 찾을 수 있게 오픈카톡 닉네임을 적어 주세요', '#jContact');
    if (row.source === '기타: ') return fail('기타 경로를 적어 주세요', '#jEtc');
    fail('');
    if ($('#jHp').value) return; // 자동 입력 봇
    const b = $('#jGo'); b.disabled = true; b.textContent = '보내는 중…';
    try { await applyJoin(row); done = { id: row.game_id, re: isMember(app, row.game_id) }; app.rerender(); window.scrollTo(0, 0); }
    catch (err) { fail(err.message); b.disabled = false; b.textContent = '신청하기'; }
  };
}

// ── 배치 진행 ─────────────────────────────────────────
export async function loadPlacement() {
  const [testers, sets] = await Promise.all([store.list('placement_testers'), store.list('placement_sets')]);
  const old = (a, b) => a.created_at.localeCompare(b.created_at); // 먼저 올린 것부터
  return { testers: testers.sort(old), sets: sets.sort(old) };
}
export function setsHtml(sets, canDelete) {
  if (!sets.length) return '<div class="mute small">아직 올라온 경기가 없어요</div>';
  const w = sets.filter(s => s.applicant_won).length;
  return `<div class="small"><b>${w}승 ${sets.length - w}패</b> (신청자 기준)</div><ol class="pl-sets">${sets.map((s, i) => `<li><span class="mute">${i + 1}세트</span> <b class="${s.applicant_won ? 'up' : 'down'}">${s.applicant_won ? '승' : '패'}</b> vs ${esc(s.opponent)} · ${esc(s.map)}
    ${s.observer ? `<span class="mute">· 옵저버 ${esc(s.observer)}</span>` : ''}${/^https:\/\//.test(s.replay) ? ` · <a href="${esc(s.replay)}" target="_blank" rel="noopener nofollow">리플레이</a>` : ''} <span class="small mute">기록 ${esc(s.recorded_by)}</span>${canDelete ? ` <button class="btn small" data-sdel="${esc(s.id)}">세트 삭제</button>` : ''}</li>`).join('')}</ol>`;
}

async function placement(app, el) {
  el.innerHTML = '<div class="loading">배치 현황을 불러오는 중…</div>';
  let board, extra;
  try { [board, extra] = await Promise.all([store.list('placement_board'), loadPlacement()]); }
  catch (e) { el.innerHTML = `<div class="warnbox">배치 현황을 불러오지 못했어요. ${esc(e.message)}</div>`; return; }
  const open = board.filter(b => b.status === 'testing'), fin = board.filter(b => b.status === 'approved').sort((a, b) => (b.handled_at || '').localeCompare(a.handled_at || ''));
  const of = (list, id) => list.filter(x => x.request_id === id);
  el.innerHTML = `<div class="stack"><div class="card join-row pl-apply"><div><b>아직 신청 전인가요?</b><div class="small mute">가입과 티어 배치는 신청서 하나로 받아요. 이미 냈다면 또 낼 필요 없어요.</div></div><a class="btn pri" href="#/join">신청하기</a></div>${open.map(p => {
    const ts = of(extra.testers, p.id), mine = ts.some(t => t.tester === app.me);
    return `<section class="card" data-pl="${esc(p.id)}"><h2>${esc(p.game_id)} ${raceLabel(p.race)}${isMember(app, p.game_id) ? ' <span class="tag info">재배치</span>' : ''} <span class="mute">${timeAgo(p.created_at)} 신청</span></h2>
      <dl class="pl-info"><div><dt>주로 하는 경기</dt><dd>${esc(p.main_type)}</dd></div><div><dt>래더·경력</dt><dd>${esc(p.ladder)}</dd></div><div><dt>접속하는 시간</dt><dd>${esc(p.play_time)}</dd></div></dl>
      <div class="pl-part"><b>테스터</b> ${ts.map(t => `<span class="tag info">${esc(t.tester)}</span>`).join(' ') || '<span class="mute small">아직 없어요</span>'}</div>
      <div class="pl-part">${setsHtml(of(extra.sets, p.id))}</div>
      <div class="row"><button class="btn${ts.length ? '' : ' pri'}" data-vol ${mine ? 'disabled' : ''}>${mine ? '지원했어요' : '테스터 지원'}</button><button class="btn" data-add>+ 경기 결과</button></div></section>`;
  }).join('') || '<div class="card mute">지금 배치 중인 분이 없어요</div>'}
    <section class="card"><h2>배치 결과 <span class="mute">최근 30일</span></h2>${fin.map(p => `<div class="join-row"><div><b>${esc(p.game_id)}</b> ${raceLabel(p.race)}</div><div>${tierBadge(p.tier)} <span class="small mute">${timeAgo(p.handled_at)}</span></div></div>`).join('') || '<div class="mute small">아직 없어요</div>'}</section></div>`;

  const needMe = () => { if (app.me) return true; app.toast('먼저 내 선수를 설정해 주세요'); app.pickMe(); return false; };
  el.querySelectorAll('[data-pl]').forEach(card => {
    const p = open.find(x => x.id === card.dataset.pl);
    card.querySelector('[data-vol]').onclick = async e => {
      if (!needMe()) return; e.target.disabled = true;
      try { await store.insert('placement_testers', { request_id: p.id, tester: app.me }); app.toast('테스터로 지원했어요'); app.rerender(); }
      catch (err) { app.toast(err.message); e.target.disabled = false; }
    };
    card.querySelector('[data-add]').onclick = () => { if (needMe()) addSet(app, p, of(extra.testers, p.id)); };
  });
}

function addSet(app, p, testers) {
  const ids = [...app.players.keys()].filter(x => !C.HIDE_IDS.includes(x)).sort((a, b) => a.localeCompare(b));
  const maps = [...new Set(['투혼', ...(app.maps || []).map(m => m.map_name)])];
  const first = testers.some(t => t.tester === app.me) ? app.me : (testers[0] || {}).tester || app.me;
  let won = null;
  app.modal(`<h3 id="modalTitle">${esc(p.game_id)} 배치 경기 결과</h3><p class="mute small">한 세트씩 올려 주세요. 잘못 올린 세트는 운영진이 지울 수 있어요.</p>
    <div class="join-card" style="max-width:none;margin-top:12px">
    <label class="lbl">상대한 사람<select class="fld" id="psO">${ids.map(x => `<option ${x === first ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select></label>
    <label class="lbl">맵<select class="fld" id="psM">${maps.map(x => `<option>${esc(x)}</option>`).join('')}</select></label>
    <div class="lbl"><span>결과</span><div class="row"><button type="button" class="chip" data-w="1">${esc(p.game_id)} 승</button><button type="button" class="chip" data-w="0">${esc(p.game_id)} 패</button></div></div>
    <label class="lbl">옵저버 (선택)<input class="fld" id="psB" maxlength="80" autocomplete="off"></label>
    <label class="lbl">리플레이 링크 (선택)<input class="fld" id="psR" type="url" maxlength="300" autocomplete="off" placeholder="https://"></label>
    <div class="down small" id="psE" role="alert"></div>
    <div class="row" style="justify-content:flex-end"><button class="btn" data-close>취소</button><button class="btn pri" id="psG">올리기</button></div></div>`, m => {
    const $ = s => m.querySelector(s);
    m.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { won = b.dataset.w === '1'; m.querySelectorAll('[data-w]').forEach(x => x.classList.toggle('on', x === b)); });
    $('#psG').onclick = async () => {
      const replay = $('#psR').value.trim();
      if (won === null) { $('#psE').textContent = '승패를 골라 주세요'; return; }
      if (replay && !/^https:\/\/\S+$/.test(replay)) { $('#psE').textContent = '리플레이 링크는 https://로 시작해야 해요'; return; }
      $('#psG').disabled = true;
      try { await store.insert('placement_sets', { request_id: p.id, opponent: $('#psO').value, map: $('#psM').value, applicant_won: won, observer: $('#psB').value.trim(), replay, recorded_by: app.me }); app.closeModal(); app.toast('경기 결과를 올렸어요'); app.rerender(); }
      catch (e) { $('#psE').textContent = e.message; $('#psG').disabled = false; }
    };
  });
}
