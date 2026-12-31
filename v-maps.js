import { esc, C } from './util.js?v=20270101e';

// 시즌 맵 받기 — 맵 파일은 올리지 않고, 제작·배포하는 블로그 글로 연결만 함
// 시즌이 바뀌면 PACK과 GROUPS만 고치면 됨
const BLOG = 'https://910map.tistory.com/';
const PACK = { label: 'ASL 시즌23', url: BLOG + '261' };
const GROUPS = [
  { title: 'ASL 시즌23 맵', maps: [
    ['버터', 'Butter 2.2', 2, '253'],
    ['마스커레이드', 'Masquerade 1.0', 2, '254'],
    ['어센션', 'Ascension 1.1b', 3, '255'],
    ['마리골드', 'Marigold 1.0', 4, '258'],
    ['뉴노멀', 'New Normal 1.0', 4, '259'],
    ['머즐 플래시', 'Muzzle Flash 1.0', 4, '260'],
    ['녹아웃', 'KnockOut 1.4', 4, '257']
  ] },
  { title: '같이 쓰는 맵', maps: [
    ['폴리포이드', 'Polypoid 1.75', 0, '251'],
    ['네오실피드', 'Neo Sylphid 3.2', 0, ''],
    ['옥타곤', 'Octagon 2.0', 0, ''],
    ['라데온', 'Radeon 1.2', 0, '']
  ] }
];

const tile = ([ko, en, n, post]) => `<a class="tile" href="${esc(BLOG + post)}" target="_blank" rel="noopener">
  ${n ? `<span class="k">${n}인용</span>` : ''}<span class="v">${esc(ko)}</span><span class="s">${esc(en)}</span>
  <span class="mapgo">${post ? '맵 글 열기 →' : '블로그에서 찾기 →'}</span></a>`;

export function render(app, el) {
  el.innerHTML = `
  <div class="head"><div><div class="eyebrow">MAPS</div><h1 class="title">시즌 맵 받기</h1>
    <div class="desc">맵을 누르면 강구열의 스타크래프트 맵 블로그로 이동해요. 파일은 그 글에서 받으면 됩니다.</div></div>
    <div class="row"><a class="btn pri" href="${esc(PACK.url)}" target="_blank" rel="noopener">⬇ ${esc(PACK.label)} 맵 다운로드</a>
    <a class="btn" href="${esc(C.ROULETTE_URL)}" target="_blank" rel="noopener">🎯 맵 - 룰렛돌리기</a></div></div>
  <div class="stack">
    ${GROUPS.map(g => `<section class="card"><h2>${esc(g.title)} <span class="mute">${g.maps.length}개</span></h2><div class="mapgrid">${g.maps.map(tile).join('')}</div></section>`).join('')}
    <section class="card"><h2>받은 맵 넣는 곳</h2><div style="font-size:14px;line-height:1.8">윈도우 기준 <b>문서 → StarCraft → Maps</b> 폴더에 맵 파일을 넣고, 게임에서 방을 만들 때 고르면 됩니다. 압축 파일이면 먼저 풀어 주세요.</div></section>
  </div>`;
}
