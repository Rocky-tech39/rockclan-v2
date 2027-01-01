// 쓰기 저장소: WRITE_URL이 있으면 Supabase, 없으면 이 브라우저에만 저장(시연 모드)
import { C, ls, uid } from './util.js?v=20270101i';

export const isDemo = !C.WRITE_URL || !C.WRITE_KEY;

async function api(method, path, body) {
  const res = await fetch(`${C.WRITE_URL}/rest/v1/${path}`, {
    method,
    headers: { apikey: C.WRITE_KEY, ...(C.WRITE_KEY.startsWith('eyJ') ? { Authorization: `Bearer ${C.WRITE_KEY}` } : {}), 'Content-Type': 'application/json', Prefer: 'return=representation' },
    body: body ? JSON.stringify(body) : undefined, cache: 'no-store'
  });
  if (!res.ok) throw new Error(`저장 실패 (${res.status}) ${await res.text().catch(() => '')}`);
  return res.status === 204 ? null : res.json();
}

const local = {
  list(t) { return ls.get('rc.db.' + t, []); },
  save(t, v) { ls.set('rc.db.' + t, v); }
};

export const store = {
  async list(table, query = '') {
    if (isDemo) return local.list(table).slice().sort((a, b) => (b.created_at || '').localeCompare(a.created_at || ''));
    return api('GET', `${table}?select=*&order=created_at.desc${query}`);
  },
  async insert(table, row) {
    const r = { id: uid(), created_at: new Date().toISOString(), ...row };
    if (isDemo) { const all = local.list(table); all.push(r); local.save(table, all); return r; }
    const out = await api('POST', table, r); return out[0];
  },
  async update(table, id, patch) {
    if (isDemo) { const all = local.list(table); const i = all.findIndex(x => x.id === id); if (i >= 0) { all[i] = { ...all[i], ...patch }; local.save(table, all); return all[i]; } return null; }
    const out = await api('PATCH', `${table}?id=eq.${encodeURIComponent(id)}`, patch); return out[0];
  },
  async remove(table, match) {
    if (isDemo) { local.save(table, local.list(table).filter(x => !Object.entries(match).every(([k, v]) => x[k] === v))); return; }
    const q = Object.entries(match).map(([k, v]) => `${k}=eq.${encodeURIComponent(v)}`).join('&');
    await api('DELETE', `${table}?${q}`);
  }
};

// ── 운영진 로그인 (Supabase Auth, 공용 운영진 계정) ─────────────────
// 비밀번호는 저장하지 않고, 로그인 후 받은 토큰만 이 브라우저에 보관
const AUTH_KEY = 'rc.admin';
async function authCall(grant, body) {
  const res = await fetch(`${C.WRITE_URL}/auth/v1/token?grant_type=${grant}`, { method: 'POST', headers: { apikey: C.WRITE_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const j = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(j.error_description || j.msg || j.message || `로그인 실패 (${res.status})`);
  const s = { access_token: j.access_token, refresh_token: j.refresh_token, expires_at: j.expires_at || Math.floor(Date.now() / 1000) + (j.expires_in || 3600), email: (j.user && j.user.email) || '' };
  ls.set(AUTH_KEY, s); return s;
}
export const auth = {
  get session() { return ls.get(AUTH_KEY, null); },
  get loggedIn() { return !!ls.get(AUTH_KEY, null); },
  get worker() { return ls.get('rc.admin.worker', ''); },
  set worker(v) { ls.set('rc.admin.worker', v); },
  async login(email, password) { return authCall('password', { email, password }); },
  logout() { ls.set(AUTH_KEY, null); },
  async token() {
    let s = ls.get(AUTH_KEY, null); if (!s) return null;
    if (Date.now() / 1000 > s.expires_at - 60) {
      try { s = await authCall('refresh_token', { refresh_token: s.refresh_token }); } catch (e) { ls.set(AUTH_KEY, null); throw new Error('운영진 로그인이 만료됐어요. 다시 로그인해 주세요'); }
    }
    return s.access_token;
  }
};
// 운영진 권한으로 쓰기 (로그인 토큰 사용)
async function adminApi(method, path, body, prefer = 'return=representation') {
  const t = await auth.token(); if (!t) throw new Error('운영진 로그인이 필요해요');
  const res = await fetch(`${C.WRITE_URL}/rest/v1/${path}`, { method, headers: { apikey: C.WRITE_KEY, Authorization: `Bearer ${t}`, 'Content-Type': 'application/json', Prefer: prefer }, body: body ? JSON.stringify(body) : undefined, cache: 'no-store' });
  if (!res.ok) throw new Error(`운영진 저장 실패 (${res.status}) ${await res.text().catch(() => '')}`);
  return res.status === 204 ? null : res.json().catch(() => null);
}
export const admin = {
  list: (table, query = '') => adminApi('GET', `${table}?select=*&order=created_at.desc${query}`),
  upsert: (table, row) => adminApi('POST', `${table}?on_conflict=id`, row, 'resolution=merge-duplicates,return=representation'),
  update: (table, id, patch) => adminApi('PATCH', `${table}?id=eq.${encodeURIComponent(id)}`, patch),
  remove: (table, q) => adminApi('DELETE', `${table}?${q}`),
  rpc: (fn, args) => adminApi('POST', `rpc/${fn}`, args)
};
// 가입 신청: 익명은 넣기만 가능(읽기 권한 없음)이라 return=minimal로 보냄
export async function applyJoin(row) {
  if (isDemo) { await store.insert('join_requests', { ...row, status: 'pending' }); return; }
  let res;
  try { res = await fetch(`${C.WRITE_URL}/rest/v1/join_requests`, { method: 'POST', headers: { apikey: C.WRITE_KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify(row) }); }
  catch (e) { throw new Error('연결이 끊겼어요. 잠시 뒤 다시 눌러 주세요'); }
  if (res.ok) return;
  const t = await res.text().catch(() => '');
  if (res.status === 409) throw new Error('이 아이디로 이미 신청이 접수돼 있어요. 오픈카톡에서 말씀해 주세요');
  if (/too_many_requests/.test(t)) throw new Error('지금 신청이 몰려 있어요. 한 시간 뒤 다시 하거나 오픈카톡으로 문의해 주세요');
  throw new Error(`신청을 보내지 못했어요 (${res.status}). 오픈카톡으로 문의해 주세요`);
}
// 로그인 없이 부르는 함수 (작성자 본인 글 수정·삭제 등)
export async function rpc(fn, args) {
  const res = await fetch(`${C.WRITE_URL}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { apikey: C.WRITE_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(args) });
  if (!res.ok) { const t = await res.text().catch(() => ''); throw new Error(/권한/.test(t) ? '이 기기에서 쓴 글만 고칠 수 있어요' : `실패 (${res.status})`); }
  return res.status === 204 ? null : res.json().catch(() => null);
}
export async function sha256hex(s) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
}
