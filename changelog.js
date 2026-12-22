// 업데이트 기록 — 새로 올릴 때마다 맨 위에 추가
// type: new(새 기능) / improve(개선) / fix(수정)
// posts: 반영한 의견 게시판 글 id → 게시판에서 해당 글에 "반영완료" 표시
export const CHANGELOG = [
  { date: '2026-12-20', items: [
    { type: 'fix', text: '결과 제출(프로리그): 자동 짝짓기가 켜져 있으면 "+ 개인전 세트"로 추가한 세트(에결 등)가 바로 사라지던 문제 — 직접 추가한 세트는 그대로 유지', by: 'Strive' }
  ] },
  { date: '2026-12-17', items: [
    { type: 'new', text: '운영진 로그인(공용 운영진 계정) + 운영진 메뉴: 클랜원 추가·말소·이름 변경(예전 기록까지 새 이름으로)·종족·티어 변경, 작업자 이름 기록', by: 'Veeny', posts: ['b425eee9-fc76-4d17-b0f0-034634054304'] },
    { type: 'new', text: '의견 게시판: 내가 쓴 의견 수정·삭제(쓴 기기에서), 운영진은 모든 글 수정·삭제·진행 상태 변경, 댓글 삭제', by: 'Veeny', posts: ['b425eee9-fc76-4d17-b0f0-034634054304', '4027f485-9de5-4cb3-b9fb-d7b07f94cbab'] }
  ] },
  { date: '2026-12-17', items: [
    { type: 'new', text: '결과 제출(프로리그): "묻고 더블" — 최근 프로리그 멤버 불러오기. 고르면 두 팀 멤버와 개인전 순서를 그대로 가져오고, 추가·삭제·드래그로 고쳐서 바로 입력', by: 'MiSTY', posts: ['99e543c6-9df8-4942-8133-662e90d21a6c'] },
    { type: 'improve', text: '결과 제출: 선수 칩을 끌어서(드래그앤드롭) 순서 바꾸기·다른 팀으로 옮기기 — 프로리그는 바뀐 순서대로 개인전 세트가 다시 짝지어짐. 빼기는 칩의 ✕ 버튼', by: 'MiSTY', posts: ['99e543c6-9df8-4942-8133-662e90d21a6c'] }
  ] },
  { date: '2026-12-17', items: [
    { type: 'new', text: '결과 제출(프로리그): 팀1·팀2에 넣은 순서대로 개인전 세트 자동 짝짓기 (1번 vs 1번, 2번 vs 2번 …) — 승패만 누르면 끝', by: 'MiSTY', posts: ['2e391c36-3102-44f5-8e60-2cdd9d37c601'] },
    { type: 'fix', text: 'Glory 선수 말소 — 선수 목록·랭킹·입력 목록에서 제외 (지난 경기 기록은 그대로)', by: 'Veeny', posts: ['8bf243dc-e2e6-40f4-9117-8b5773a2f221'] }
  ] },
  { date: '2026-11-27', items: [
    { type: 'new', text: '클랜 이벤트에 Rock 생컨 리그 추가 — 2:2 8강 토너먼트 대진표·일정·상금(Pang님 후원 50,000원) 페이지' }
  ] },
  { date: '2026-11-13', items: [
    { type: 'fix', text: '같은 날 제출된 경기들이 거꾸로(나중에 올린 경기부터) 레이팅 계산되던 문제 — 이제 먼저 올린 경기부터 순서대로 계산되고, 선수 프로필 최근 경기도 실제 순서대로 표시' }
  ] },
  { date: '2026-11-09', items: [
    { type: 'new', text: '경기 기록 수정 요청에서 같은 날 경기 순서도 바꿀 수 있게 (예: 프로리그 1차·2차·3차 순서 — 레이팅이 그 순서대로 다시 계산됨)', by: 'Veeny', posts: ['97830f7d-0bc4-43a1-abc9-6338ae526427'] },
    { type: 'improve', text: '의견 게시판: 최신 글이 위로 오게 기본 정렬 변경, 글마다 작성 날짜와 반영된 업데이트 날짜 표시' },
    { type: 'fix', text: '같은 경기에 수정 요청이 여러 번 들어오면 앞 요청 일부가 무시될 수 있던 문제 — 이제 올린 순서대로 차례로 적용' }
  ] },
  { date: '2026-11-07', items: [
    { type: 'fix', text: '지난 시즌 랭킹·경기 기록에서 선수를 누르면 그 시즌 기록으로 열리게 (전에는 항상 현재 시즌으로 열림)', by: 'Pang', posts: ['94aba616-2c39-448d-af96-73713bf38706'] },
    { type: 'improve', text: '라이벌 끝장전 바뀐 매치업 반영: 남은 3대진 → 새 5대진 (총 13라운드)', by: 'Pang', posts: ['72214bf0-7247-4db1-aa2a-2f78bc91b87c'] },
    { type: 'new', text: '라이벌 끝장전: 운영진이 페이지에서 경기 추가·삭제·선수 변경 가능' }
  ] },
  { date: '2026-11-06', items: [
    { type: 'improve', text: '운영진에 IN 추가 (Rocky·MiSTY·Strive·Pang·Friend·Veeny·IN)' }
  ] },
  { date: '2026-11-06', items: [
    { type: 'improve', text: '클랜 이벤트: K.E.D.(우승 하나·준우승 머머리), Summer 다이아·왕관 리그(우승 Strive·준우승 순대·3위 달선) 시상대 추가' },
    { type: 'new', text: '클랜 이벤트 메뉴: 라이벌 끝장전 · K.E.D. League · Summer League 페이지를 한곳에서 (끝장전은 실시간 A조/B조 스코어), 랭킹 위에 끝장전 진행 띠' }
  ] },
  { date: '2026-11-06', items: [
    { type: 'new', text: '라이벌 끝장전 결과(끝난 8라운드)를 개인전 7경기씩 레이팅에 반영 — 맵 기록이 없어 "끝장전(맵 미기록)"으로 표시' },
    { type: 'new', text: '선수 프로필에 라이벌 끝장전 카드: 라운드별 스코어·다시보기 링크·끝장전 페이지 바로가기' }
  ] },
  { date: '2026-11-02', items: [
    { type: 'new', text: '경기 기록 수정 요청에서 세트별 출전 선수도 바꿀 수 있게 (예: MiSTY → Rupark, 팀 명단도 자동 정리)' },
    { type: 'improve', text: '수정 요청: "승자 바꾸기" 체크 대신 이긴 쪽을 직접 눌러서 고르게' },
    { type: 'new', text: '경기 기록 수정 요청에서 경기 날짜도 바꿀 수 있게 (프로리그는 세트 전체가 함께 이동)', by: 'Veeny' },
    { type: 'fix', text: '랭킹: 14일 넘게 경기가 없는 선수를 숨기던 기준을 없앰 — 순위 번호가 중간에 비던 문제(예: 10위가 안 보임) 해결' }
  ] },
  { date: '2026-10-25', items: [
    { type: 'fix', text: '결과 제출: 프로리그 한 팀에 5명 이상 넣을 수 없던 문제 (이제 팀당 8명까지)' }
  ] },
  { date: '2026-10-15', items: [
    { type: 'new', text: '에이스 결정전 표시: 프로리그 결과 제출 때 세트마다 "에결" 버튼으로 선택 (맵과 상관없이), 3:3 이상 동점 뒤 마지막 세트면 안내 · 경기 기록에 "에결" 배지', by: 'Nangman', posts: ['cdd8c056-fa4a-4609-97f9-2e89486449ec'] },
    { type: 'improve', text: 'Beta 딱지 떼고 정식 v2로 · 테스트·예시로 넣었던 제출 기록 정리' }
  ] },
  { date: '2026-10-12', items: [
    { type: 'improve', text: '운영진에 Veeny 추가 (Rocky·MiSTY·Strive·Pang·Friend·Veeny)', by: '익명 클랜원', posts: ['38ede54d-128e-4453-9218-08fd8c43933f'] }
  ] },
  { date: '2026-10-11', items: [
    { type: 'new', text: '운영진(Rocky·MiSTY·Strive·Pang·Friend)이 올린 결과·수정 요청은 상대 확인 없이 바로 반영, 대기 중인 결과도 운영진이 승인 가능' },
    { type: 'improve', text: '결과 확인: 제출된 결과를 누르면 세트별 맵·선수·승자가 펼쳐져서 확인하기 쉬워짐' }
  ] },
  { date: '2026-10-10', items: [
    { type: 'improve', text: '선수 프로필: 전적·승률 아래에 개인전/팀전 따로 표시 (랭킹의 개인전·팀전 탭은 원래 그 종류 전적만 보여줘요)' },
    { type: 'improve', text: '모바일 랭킹: 이름 옆에 티어, 아래 줄에 승-패·승률 표시' }
  ] },
  { date: '2026-10-09', items: [
    { type: 'new', text: '결과 제출: 선수 이름을 입력해서 찾기 (예: "Ve" → Veeny, Enter로 추가)', by: 'Veeny', posts: ['ab5216ed-160d-4403-af4c-36be4b63058b'] },
    { type: 'fix', text: '모바일에서 화면 맨 아래가 하단 탭에 가려지던 문제', by: 'Veeny', posts: ['ce6a4958-5223-4918-8e6f-6a5ecc19209e'] },
    { type: 'improve', text: '[S.U] 선수 3명을 선수 목록에서 숨김 · 선수 칸 전체 목록이 50명에서 잘리던 문제 수정' }
  ] },
  { date: '2026-10-03', items: [
    { type: 'improve', text: '모바일 하단 탭: 아이콘 추가, 지금 보는 탭을 파란색으로 강조, 확인할 결과 숫자 표시' }
  ] },
  { date: '2026-10-02', items: [
    { type: 'new', text: '랭킹 "전체 시즌 통합" — 시즌 리셋 없이 첫 기록부터 이어서 계산한 통산 점수', by: 'Veeny', posts: ['8b7fad4f-13dc-42cd-8f62-557419acdf1d'] },
    { type: 'new', text: '선수 프로필에 상대 티어별 개인전 기록 (예전 기록실처럼)', by: 'IN', posts: ['1432f218-0c88-4978-b6be-60ada891b3d3'] },
    { type: 'new', text: '명단에 없는 선수 등록 신청 (운영진 승인 후 사용)' },
    { type: 'new', text: '팀전 세트에서 출전 선수 여러 명 선택 (2:2·3:3·4:4 인원에 맞춤)' },
    { type: 'improve', text: '전력 분석: 이름 옆 숫자가 무슨 점수인지 표시, 예상 승률에 티어 보정 반영' },
    { type: 'improve', text: '기본 점수를 기존 ELO로 (개편 레이팅 v2는 랭킹에서 비교용으로 선택)' },
    { type: 'improve', text: '선수 목록을 티어별로 묶고 점수·승패 표시 · 경기 전 승리 확률 막대 2색' },
    { type: 'new', text: '밝은 화면, 락클랜 로고, 종족 배지, "v2 둘러보기" 안내 페이지' },
    { type: 'new', text: 'v2 Beta 오픈 — 결과 직접 제출 + 상대 확인, 기록 수정·삭제 요청, 선수 프로필, 전력 분석, 의견 게시판' }
  ] }
];

// 보류한 의견 (게시판에 "보류" 표시)
export const HELD_POSTS = { '4027f485-9de5-4cb3-b9fb-d7b07f94cbab': '로그인이 없어서 남의 글도 지울 수 있게 돼서 보류' };

export const DONE_POSTS = new Map();
for (const d of CHANGELOG) for (const it of d.items) for (const id of it.posts || []) DONE_POSTS.set(id, d.date);
