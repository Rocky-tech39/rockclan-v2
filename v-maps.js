import { esc, C } from './util.js?v=20270101n';

// 시즌 맵 — 차기 시즌 신맵(maps/next/)과 ASL 시즌21 공식맵(maps/asl21/)은 사이트에서 바로 보고 받기, 파일이 없는 맵은 배포 블로그로 연결
// 새 묶음이 나오면 maps/next/ 파일과 PACK·NEXT만 바꾸면 됨. 다운로드 이름은 배포된 원래 파일 이름 그대로.
const BLOG = 'https://910map.tistory.com/';
const PACK = { file: 'maps/next/all.zip', name: '1231_신맵1.0.zip', size: '7.8MB', url: BLOG + '261' };
// files: [버튼 이름, 파일, 받을 때 이름]
const NEXT = [
  { id: 'butter', ko: '버터', en: 'Butter', ver: '2.2', n: 2, by: '정호진 (Hozzi)', type: '난전형 힘싸움맵', size: '112×128', post: '253',
    note: '2.1에서 지역별 지형 유불리와 2시 멀티 자리의 건설 지형을 고친 버전',
    files: [['일반', 'butter.scx', '(2)Butter 2.2.scx'], ['관전용(Ob)', 'butter-ob.scx', '(2)Butter 2.2(Ob).scx']] },
  { id: 'masquerade', ko: '마스커레이드', en: 'Masquerade', ver: '1.0', n: 2, by: '주현서 (LatiAs)', type: '능선형 힘싸움맵', size: '104×128', post: '254',
    note: '엇갈려 놓인 세 능선에서 교전 위치를 잡는 것이 중요한 맵',
    files: [['일반', 'masquerade.scx', '(2)Masquerade_1.0.scx'], ['관전용(Ob)', 'masquerade-ob.scx', '(2)Masquerade_1.0(Ob).scx'], ['Fog', 'masquerade-fog.scx', '(2)Masquerade_1.0(Fog).scx']] },
  { id: 'ascension', ko: '어센션', en: 'Ascension', ver: '1.1b', n: 3, by: '주현서 (LatiAs)', type: '고지형 힘싸움맵', size: '128×128', post: '255',
    note: '블루스톰을 3인용으로 재해석한 맵. 그림은 배포본에 든 1.1 그림',
    files: [['일반', 'ascension.scx', '(3)Ascension_1.1b.scx'], ['관전용(Ob)', 'ascension-ob.scx', '(3)Ascension_1.1b(Ob).scx']] },
  { id: 'marigold', ko: '마리골드', en: 'Marigold', ver: '1.0', n: 4, by: '양창목 (Waldstein)', type: '고지형 힘싸움맵', size: '128×128', post: '258',
    note: '중앙 언덕 장악이 핵심. 0.90과 내용은 같고 버전 표기만 바뀜',
    files: [['일반', 'marigold.scx', '(4)Marigold 1.0.scx'], ['관전용(Ob)', 'marigold-ob.scx', '(4)Marigold 1.0(Ob).scx']] },
  { id: 'newnormal', ko: '뉴노멀', en: 'New Normal', ver: '1.0', n: 4, by: '김응서 (Earthattack)', type: '중앙집중형 힘싸움맵', size: '128×128', post: '259',
    note: '미네랄을 한 덩어리로 모은 맵. 0.90과 내용은 같고 버전 표기만 바뀜',
    files: [['일반', 'newnormal.scx', '(4)NewNormal1.0.scx'], ['관전용(Ob)', 'newnormal-ob.scx', '(4)NewNormal1.0_Ob.scx']] },
  { id: 'muzzleflash', ko: '머즐 플래시', en: 'Muzzle Flash', ver: '1.0', n: 4, by: '양창목 (Waldstein)', type: '순환형 반섬맵', size: '128×128', post: '260',
    note: '본진이 빠른무한식 자원인 반섬맵. 0.90에서 본진·앞마당 언덕 벽 일부를 두껍게 고침',
    files: [['일반', 'muzzleflash.scx', '(4)Muzzle Flash 1.0.scx'], ['관전용(Ob)', 'muzzleflash-ob.scx', '(4)Muzzle Flash 1.0(Ob).scx']] },
  { id: 'knockout', ko: '녹아웃', en: 'KnockOut', ver: '1.4', n: 4, by: '김응서 (Earthattack)', type: '언덕형 힘싸움맵', size: '128×128', post: '257', old: true,
    note: 'ASL 시즌21에서도 쓴 맵. 시즌21 배포본의 1.4와 같은 파일',
    files: [['일반', 'knockout.scx', '(4)KnockOut1.4.scx'], ['관전용(Ob)', 'knockout-ob.scx', '(4)KnockOut1.4_(Ob).scx'], ['혼자하기(Solo)', 'knockout-solo.scx', '(4)KnockOut1.4_(Solo).scx']] }
];
const ASL21 = [
  { id: 'neosylphid', ko: '네오실피드', en: 'Neo Sylphid', ver: '3.2', n: 3,
    note: '3인용 맵. 배포본에 따로 든 설명 글은 없음',
    files: [['일반', 'neosylphid.scx', '(3)Neo_Sylphid_3.2.scx'], ['관전용(Ob)', 'neosylphid-ob.scx', '(3)Neo_Sylphid_3.2(Ob).scx']] },
  { id: 'octagon', ko: '옥타곤', en: 'Octagon', ver: '1.0', n: 4, by: '김응서 (Earthattack)', type: '중앙집중형 힘싸움맵', size: '128×128',
    note: '시즌21 배포본은 1.0. ShieldBattery 래더에서 쓰는 2.0과는 다른 버전',
    files: [['일반', 'octagon.scx', '(4)Octagon1.0.scx'], ['관전용(Ob)', 'octagon-ob.scx', '(4)Octagon1.0_(Ob).scx'], ['혼자하기(Solo)', 'octagon-solo.scx', '(4)Octagon1.0_(Solo).scx']] },
  { id: 'polestar', ko: '폴스타', en: 'Pole Star', ver: '1.1', n: 4, by: '김재민 (KM-)', type: '거점 점거형 힘싸움맵', size: '128×128',
    note: '외곽 멀티와 센터가 이어져 있어 거점을 차지하는 것이 중요한 맵',
    files: [['일반', 'polestar.scx', '(4)Pole Star 1.1.scx'], ['관전용(Ob)', 'polestar-ob.scx', '(4)Pole Star 1.1 (ob).scx']] },
  { id: 'attitude', ko: '애티튜드', en: 'Attitude', ver: '1.0', n: 4, by: '양창목 (Waldstein)', type: '전술형 힘싸움맵', size: '128×128',
    note: '멀티 진입로가 길목이라 전술적인 움직임이 중요한 맵',
    files: [['일반', 'attitude.scx', '(4)Attitude 1.0.scx'], ['관전용(Ob)', 'attitude-ob.scx', '(4)Attitude 1.0(Ob).scx']] },
  { id: 'matchpoint', ko: '매치포인트', en: 'MatchPoint', ver: '1.4', n: 2, by: '김응서 (Earthattack)', size: '112×128',
    note: '언덕 거점 뒤로 돌아가는 러시 경로가 여러 개인 맵',
    files: [['일반', 'matchpoint.scx', '(2)MatchPoint1.4.scx'], ['관전용(Ob)', 'matchpoint-ob.scx', '(2)MatchPoint1.4_(Ob).scx'], ['혼자하기(Solo)', 'matchpoint-solo.scx', '(2)MatchPoint1.4_(Solo).scx']] },
  { id: 'janedoe', ko: '제인도', en: 'Jane Doe', ver: '1.2', n: 2, by: '양창목 (Waldstein)', type: '복합형 난전맵', size: '128×96',
    note: '외곽 경로를 막은 중립 건물이 부서지면 멀티가 이어지는 맵',
    files: [['일반', 'janedoe.scx', '(2)Jane Doe 1.2.scx'], ['관전용(Ob)', 'janedoe-ob.scx', '(2)Jane Doe 1.2(Ob).scx']] }
];
NEXT.forEach(m => { m.dir = 'maps/next/'; m.tag = m.old ? '기존 맵' : '신맵'; });
ASL21.forEach(m => { m.dir = 'maps/asl21/'; m.post = '238'; m.old = true; m.tag = '시즌21'; });
const ALL = [...NEXT, ...ASL21];
const LINKS = [
  ['폴리포이드', 'Polypoid 1.75', '251'],
  ['라데온', 'Radeon 1.2', '']
];

const dl = (m, [label, file, name], cls = '') => `<a class="btn small ${cls}" href="${m.dir + file}" download="${esc(name)}">⬇ ${esc(label)}</a>`;

const card = m => `<div class="mapcard">
  <button type="button" class="mapimg" data-map="${m.id}" aria-label="${esc(m.ko)} 크게 보기"><img src="${m.dir + m.id}-s.jpg" alt="${esc(m.ko)} 맵 전체 그림" loading="lazy"></button>
  <div class="mapbody"><div class="row" style="gap:6px"><b class="mapname">${esc(m.ko)}</b><span class="tag ${m.old ? 'mute' : 'acc'}">${m.tag}</span></div>
    <div class="small mute">${esc(m.en)} ${esc(m.ver)} · ${m.n}인용</div>
    <div class="row" style="gap:6px;margin-top:auto">${dl(m, ['받기', ...m.files[0].slice(1)], 'pri')}<button type="button" class="btn small" data-map="${m.id}">크게 보기</button></div></div></div>`;

const detail = m => `<div class="row" style="justify-content:space-between"><h3 id="modalTitle">${esc(m.ko)} <span class="mute" style="font-weight:400">${esc(m.en)} ${esc(m.ver)}</span></h3><button type="button" class="btn small" data-x aria-label="닫기">✕</button></div>
  <img class="mapbig" src="${m.dir + m.id}.jpg" alt="${esc(m.ko)} 맵 전체 그림">
  <div class="small mute">${[m.n + '인용', m.size, m.type, m.by && '제작 ' + m.by].filter(Boolean).map(esc).join(' · ')}</div>
  <p style="margin:8px 0 12px;font-size:14px">${esc(m.note)}</p>
  <div class="row" style="gap:8px">${m.files.map((f, i) => dl(m, f, i ? '' : 'pri')).join('')}<a class="small" href="${esc(BLOG + m.post)}" target="_blank" rel="noopener">${m.post === '238' ? '배포 원문' : '맵 설명 원문'} →</a></div>`;

export function render(app, el) {
  el.innerHTML = `
  <div class="head"><div><div class="eyebrow">MAPS</div><h1 class="title">시즌 맵 받기</h1>
    <div class="desc">그림을 누르면 크게 보이고, 파일은 여기서 바로 받을 수 있어요.</div></div>
    <div class="row"><a class="btn pri" href="${PACK.file}" download="${esc(PACK.name)}">⬇ 신맵 7개 한 번에 받기 (${PACK.size})</a>
    <a class="btn" href="${esc(C.ROULETTE_URL)}" target="_blank" rel="noopener">🎯 맵 - 룰렛돌리기</a></div></div>
  <div class="stack">
    <section class="card"><h2>차기 시즌 신맵 <span class="mute">ASL 시즌23 · 2026-12-31 배포 묶음 · ${NEXT.length}개</span></h2><div class="mapgrid">${NEXT.map(card).join('')}</div>
      <div class="small mute" style="margin-top:12px">맵 저작권은 각 제작자에게 있어요. 배포 원문: <a href="${esc(PACK.url)}" target="_blank" rel="noopener">강구열의 스타크래프트 맵</a></div></section>
    <section class="card"><h2>ASL 시즌21 공식맵 <span class="mute">지금까지 쓰던 맵 · ${ASL21.length}개</span></h2><div class="mapgrid">${ASL21.map(card).join('')}</div>
      <div class="small mute" style="margin-top:12px">시즌21의 녹아웃 1.4는 위 묶음과 같은 파일이라 한 번만 넣었어요. 맵 저작권은 각 제작자에게 있어요. 배포 원문: <a href="${esc(BLOG)}238" target="_blank" rel="noopener">강구열의 스타크래프트 맵</a></div></section>
    <section class="card"><h2>블로그에서 받는 맵 <span class="mute">아직 사이트에 파일이 없음</span></h2><div class="mapgrid">${LINKS.map(([ko, en, post]) => `<a class="tile" href="${esc(BLOG + post)}" target="_blank" rel="noopener"><span class="v">${esc(ko)}</span><span class="s">${esc(en)}</span><span class="mapgo">${post ? '맵 글 열기 →' : '블로그에서 찾기 →'}</span></a>`).join('')}</div></section>
    <section class="card"><h2>받은 맵 넣는 곳</h2><div style="font-size:14px;line-height:1.8">윈도우 기준 <b>문서 → StarCraft → Maps</b> 폴더에 맵 파일을 넣고, 게임에서 방을 만들 때 고르면 됩니다. 한 번에 받은 압축 파일은 먼저 풀어 주세요.</div></section>
  </div>`;
  el.querySelectorAll('[data-map]').forEach(b => b.onclick = () => {
    app.modal(detail(ALL.find(m => m.id === b.dataset.map)));
    const x = document.querySelector('#modalBody [data-x]'); x.onclick = () => app.closeModal(); x.focus();
  });
}
