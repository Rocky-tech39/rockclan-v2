import { esc, raceLabel } from './util.js?v=20270101c';
import { applyJoin } from './store.js?v=20270101c';

// 클랜 가입 신청 (로그인 없이 누구나). 신청 내용은 운영진 로그인으로만 볼 수 있음
const KAKAO = 'https://open.kakao.com/o/g86uMcPh';
const RACES = ['Protoss', 'Terran', 'Zerg', 'Random'];
let done = null; // 방금 신청한 아이디

export function render(app, el) {
  const head = `<div class="head"><div><div class="eyebrow">JOIN</div><h1 class="title">가입 신청</h1>
    <div class="desc">네 가지만 적으면 돼요. 운영진이 보고 오픈카톡에서 시작 티어를 안내해 드려요.</div></div></div>`;

  if (done) {
    el.innerHTML = head + `<div class="card join-card" role="status"><h2>${esc(done)} 님, 신청이 접수됐어요</h2>
      <p style="margin:0 0 14px">이제 오픈카톡에 들어와 <b>가입 신청했어요</b>라고 한마디 남겨 주세요. 운영진이 신청 내용을 보고 안내해 드려요.</p>
      <div class="row"><a class="btn pri" href="${KAKAO}" target="_blank" rel="noopener">오픈카톡 들어가기</a><a class="btn" href="#/ranking">랭킹 둘러보기</a></div></div>`;
    done = null;
    return;
  }

  el.innerHTML = head + `<form class="card join-card" id="jf" novalidate>
    <label class="lbl">게임 아이디<input class="fld" id="jId" maxlength="20" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="배틀넷에서 쓰는 아이디 그대로"></label>
    <div class="lbl" role="radiogroup" aria-labelledby="jRl"><span id="jRl">주 종족</span><div class="row" id="jRace">${RACES.map(r => `<button type="button" class="chip" role="radio" aria-checked="false" data-race="${r}">${raceLabel(r)}</button>`).join('')}</div></div>
    <label class="lbl">래더 점수나 경력<input class="fld" id="jSkill" maxlength="200" autocomplete="off" placeholder="예: 래더 1600점, 또는 10년 쉬고 복귀"></label>
    <label class="lbl">오픈카톡 닉네임<input class="fld" id="jContact" maxlength="40" autocomplete="off" placeholder="오픈카톡에서 쓸 이름"></label>
    <label class="lbl">하고 싶은 말 (선택)<textarea class="fld" id="jMsg" maxlength="500"></textarea></label>
    <div class="join-hp" aria-hidden="true"><label>비워 두세요<input id="jHp" tabindex="-1" autocomplete="off"></label></div>
    <div class="down small" id="jErr" role="alert"></div>
    <button class="btn pri" id="jGo" type="submit">가입 신청하기</button>
    <div class="small mute">신청 내용은 운영진만 볼 수 있어요. 실명과 전화번호는 적지 마세요.</div>
  </form>`;

  const $ = s => el.querySelector(s);
  let race = '';
  el.querySelectorAll('[data-race]').forEach(b => b.onclick = () => {
    race = b.dataset.race;
    el.querySelectorAll('[data-race]').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); });
  });
  $('#jf').onsubmit = async e => {
    e.preventDefault();
    const row = { game_id: $('#jId').value.trim(), race, skill: $('#jSkill').value.trim(), contact: $('#jContact').value.trim(), message: $('#jMsg').value.trim() };
    const fail = (msg, sel) => { $('#jErr').textContent = msg; if (sel) $(sel).focus(); };
    if (row.game_id.length < 2 || /[\s,]/.test(row.game_id)) return fail('게임 아이디를 띄어쓰기 없이 2자 이상 적어 주세요', '#jId');
    if (!race) return fail('주 종족을 골라 주세요', '[data-race]');
    if (!row.skill) return fail('래더 점수나 경력을 적어 주세요. 처음이면 "입문"이라고 적으면 돼요', '#jSkill');
    if (!row.contact) return fail('운영진이 찾을 수 있게 오픈카톡 닉네임을 적어 주세요', '#jContact');
    fail('');
    if ($('#jHp').value) return; // 자동 입력 봇
    const b = $('#jGo'); b.disabled = true; b.textContent = '보내는 중…';
    try { await applyJoin(row); done = row.game_id; app.rerender(); window.scrollTo(0, 0); }
    catch (err) { fail(err.message); b.disabled = false; b.textContent = '가입 신청하기'; }
  };
}
