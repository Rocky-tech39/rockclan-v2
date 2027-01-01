// RockClan Records v2 — 설정
// READ: 기존 락클랜 경기 DB (공개 읽기 전용 키, 기존 사이트와 동일)
// WRITE: 의견 게시판·결과 제출용 별도 Supabase 프로젝트. 비워두면 '시연 모드'(이 브라우저에만 저장)
window.RC_CONFIG = {
  READ_URL: 'https://ugrvylgrkwjtyekpznau.supabase.co',
  READ_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVncnZ5bGdya3dqdHlla3B6bmF1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzI4MDgxNDMsImV4cCI6MjA4ODM4NDE0M30.tIBkee7X97IDuBQQg8ugwOrLsW2RzCRoqM-CNEnR4Ao',
  WRITE_URL: 'https://myfemuhinzubepeppgzy.supabase.co',
  WRITE_KEY: 'sb_publishable_PrVb9nt47-HwK6Oz41qHUA_wWRQrOHi',
  HIDE_IDS: ['Wonder', 'ceta', 'sika', '[S.U]동탁', '[S.U]퍼피', '[S.U]maru', 'Glory'], // Glory: 11.10 Veeny 요청으로 말소(목록·랭킹에서 제외, 지난 경기 기록은 유지)
  SEASONS: [
    { key: '2025',   label: '2025 시즌', start: '2025-09-01', end: '2025-12-31' },
    { key: '2026Q1', label: '2026 1Q',   start: '2026-01-01', end: '2026-03-31' },
    { key: '2026Q2', label: '2026 2Q',   start: '2026-04-01', end: '2026-06-30' },
    { key: '2026Q3', label: '2026 3Q',   start: '2026-07-01', end: '2026-09-30' },
    { key: '2026Q4', label: '2026 4Q',   start: '2026-10-01', end: '2026-12-31' },
    { key: '2027Q1', label: '2027 1Q',   start: '2027-01-01', end: '2027-03-31' }
  ],
  // 승급: date부터 새 티어. 그 전에 끝난 시즌은 이전 티어로 남겨 지난 기록·점수가 바뀌지 않음
  // 운영진 메뉴에서 date 이후에 티어를 저장하면 그 값이 우선
  PROMOTIONS: [
    { date: '2027-01-01', id: 'Rocky', from: 'Silver', to: 'Gold' },
    { date: '2027-01-01', id: 'Neymar', from: 'Gold', to: 'Diamond' },
    { date: '2027-01-01', id: 'Nangman', from: 'Gold', to: 'Diamond' }
  ],
  // 공식 맵 목록(season_maps)에 더해 결과 제출·맵 변경에서 고를 수 있는 맵 — 에결·팀전 맵 앞에 들어감
  EXTRA_MAPS: ['버터', '마스커레이드', '어센션', '마리골드', '뉴노멀', '머즐 플래시', '라데온'], // 2027 시즌 추가 (Veeny·Rocky 요청)
  // 프로리그 맵 룰렛 (Strive 제작)
  ROULETTE_URL: 'https://rockclan-map-roulette.uprostrive.chatgpt.site/',
  // 기본 점수 방식: 'legacy' = 기존 ELO (v1.0과 같은 방식), 'v2' = 개편 레이팅(시뮬레이션 중)
  DEFAULT_METHOD: 'legacy',
  // 운영진 아이디 — '내 선수'를 이 아이디로 설정하면: 내가 올린 결과·수정 요청은 바로 반영, 대기 중인 결과 승인, 새 선수 등록 승인/거절
  ADMINS: ['Rocky', 'MiSTY', 'Strive', 'Pang', 'Friend', 'Veeny', 'IN'],
  // 레이팅 v2 파라미터
  V2: { TIER_STEP: 100, K_SOLO: 16, K_TEAM: 12, PROVISIONAL_GAMES: 10, PROVISIONAL_MULT: 2, SOFT_RESET: 0.5 },
  // 랭킹 등록 조건
  ELIGIBLE: { GAMES: 10, OPPONENTS: 5, INACTIVE_DAYS: 14 },
  AUTO_CONFIRM_HOURS: 48,
  // 테스트·예시로 넣었던 제출 숨김 (제출자 이름 / 등록 신청 선수)
  TEST_SUBMITTERS: ['예시 데이터', '__connection_test', '__deploy_bundle'],
  TEST_PLAYERS: ['대머리독수리']
};
