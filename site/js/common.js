// ของใช้ร่วมกันทั้งหน้าร้านและหลังบ้าน
const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const hex = h => /^#[0-9a-f]{6}$/i.test(h) ? h : '#cccccc';
const imgUrl = u => /^(https:\/\/|data:image\/|look\/\d+\.jpg$)/.test(u || '') ? esc(u) : '';
const vidUrl = u => /^(https:\/\/|blob:|data:video\/)/.test(u || '') ? esc(u) : '';
const mem = {get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch {} }};

const CUR = {LAK: '₭', THB: '฿', USD: '$'};
const fmt = (n, cur = 'LAK') => (n < 0 ? '-' : '') + CUR[cur] + Math.abs(+n || 0).toLocaleString('en-US', {minimumFractionDigits: cur === 'USD' ? 2 : 0, maximumFractionDigits: cur === 'USD' ? 2 : 0});
const rateOf = (s, cur) => cur === 'THB' ? +s.thb_lak : cur === 'USD' ? +s.usd_lak : 1;
const conv = (lak, s, cur) => { const f = cur === 'USD' ? 100 : 1; return Math.round(lak / rateOf(s, cur) * f) / f };
const money = (lak, s, cur) => fmt(conv(lak, s, cur), cur);
// สินค้าที่ตั้งราคาเป็นบาท แสดงเป็นบาทเสมอ
const isThb = p => +p.price_thb > 0;
const cleanPhone = p => String(p || '').replace(/[^0-9+]/g, '');
const TZ = 'Asia/Vientiane';
const today = (off = 0) => new Date(Date.now() + off * 864e5).toLocaleDateString('en-CA', {timeZone: TZ});
const when = t => new Date(t).toLocaleString('th-TH', {timeZone: TZ, day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'});

let toastT;
function toast(m, bad) { const t = $('#toast'); t.textContent = m; if (t.showPopover) { t.popover = 'manual'; if (t.matches(':popover-open')) t.hidePopover(); t.showPopover() } t.className = 's' + (bad ? ' e' : ''); clearTimeout(toastT); toastT = setTimeout(() => t.className = '', 3200) }
function dialog(html, narrow) {
  const d = $('#dlg'); d.className = narrow ? 'n' : ''; d.innerHTML = `<div class="in">${html}</div>`;
  if (!d.open) d.showModal(); d.scrollTop = 0; return d;
}
const head = t => `<div class="dh"><h2>${esc(t)}</h2><button class="x" data-close aria-label="ปิด">×</button></div>`;
const closeDlg = () => $('#dlg').close();
$('#dlg').addEventListener('click', e => { if (e.target.id === 'dlg' || e.target.closest('[data-close]')) closeDlg() });
const formData = f => Object.fromEntries(new FormData(f));
// กันกดซ้ำระหว่างรอ และแสดงข้อผิดพลาดเป็นภาษาคน
async function busy(btn, fn, msg = errText) {
  if (btn?.disabled) return; if (btn) btn.disabled = true;
  try { return await fn() } catch (e) { console.error(e); const m = msg(e), p = $('#dlg[open] .err'); if (p) p.textContent = m; toast(m, true) } finally { if (btn) btn.disabled = false }
}
const ERR = {
  bad_voucher: 'บัตรส่วนลดนี้ใช้ไม่ได้แล้ว',
  out_of_stock: 'สินค้าไม่พอ: ', item_unavailable: 'มีสินค้าที่เลิกขายแล้วในรายการ', empty_cart: 'ยังไม่มีสินค้าในรายการ', bad_input: 'กรอกข้อมูลไม่ครบหรือไม่ถูกต้อง',
  too_many: 'มีรายการมากเกินไป กรุณาติดต่อร้าน', forbidden: 'ตำแหน่งของคุณทำรายการนี้ไม่ได้', bad_status: 'ออเดอร์นี้เปลี่ยนสถานะไปแล้ว หรือคุณไม่มีสิทธิ์',
  variant_has_stock: 'เอาสี/ไซซ์ที่ยังมีของในสต็อกออกไม่ได้', own_role: 'เปลี่ยนตำแหน่งของตัวเองไม่ได้', not_found: 'ไม่พบข้อมูล',
  'Invalid login': 'อีเมลหรือรหัสผ่านไม่ถูกต้อง', 'Email not confirmed': 'กรุณากดยืนยันในอีเมลก่อน', 'already registered': 'อีเมลนี้สมัครแล้ว', duplicate: 'รหัสสินค้านี้มีอยู่แล้ว', 'Password should': 'รหัสผ่านสั้นเกินไป', 'rate limit': 'ลองถี่เกินไป รอสักครู่แล้วลองใหม่', 'security purposes': 'ลองถี่เกินไป รอสัก 1 นาทีแล้วลองใหม่', 'not authorized': 'ระบบส่งอีเมลไปที่อยู่นี้ไม่ได้ กรุณาติดต่อเจ้าของร้าน', 'should be different': 'รหัสใหม่ต้องไม่ซ้ำกับรหัสเดิม'
};
function errText(e) {
  const m = String(e?.message || e);
  for (const k in ERR) if (m.includes(k)) return ERR[k] + (k === 'out_of_stock' ? m.split('out_of_stock:')[1] || '' : '');
  return 'ทำรายการไม่สำเร็จ ลองใหม่อีกครั้ง';
}

// ภาพวาดรองเท้า ใช้เมื่อสินค้ายังไม่มีรูปถ่าย
let shoeN = 0;
const GOODS = {
  dress: 'M118 14L130 14C134 30 156 30 160 14L172 14 180 62 164 74 208 172H82L126 74 110 62Z',
  tops: 'M108 24L128 16C132 34 158 34 162 16L182 24 226 62 206 88 188 76V166H102V76L84 88 64 62Z',
  bottoms: 'M110 18H180L196 172H160L145 70 130 172H94Z',
  bags: 'M80 72H210L226 170H64ZM112 72C112 4 178 4 178 72H164C164 26 126 26 126 72Z',
  accessories: 'M145 40A62 62 0 1 0 145.1 40ZM145 58A44 44 0 1 1 144.9 58ZM145 10L162 30 145 50 128 30Z',
  beauty: 'M122 80H168V172H122ZM128 60H162V80H128ZM130 60V30L160 14V60ZM188 120H212V172H188Z',
  other: 'M70 62H220V172H70ZM60 40H230V66H60ZM134 40H156V172H134Z'
};
function shoe(type, color) {
  const c = hex(color), id = 'sh' + (++shoeN);
  if (GOODS[type]) return `<svg viewBox="0 0 290 190" aria-hidden="true"><ellipse cx="145" cy="176" rx="90" ry="6" fill="#0002"/><path d="${GOODS[type]}" fill="${c}" fill-rule="evenodd"/></svg>`;
  const S = {
    heels: ['M22 157C44 141 74 133 100 121 132 127 172 95 200 47 213 28 240 27 249 44 257 62 256 76 250 88 226 91 206 106 181 131 160 151 140 165 110 166L38 167C22 167 14 163 22 157Z',
      '<path d="M224 97C236 112 238 140 240 171L248 171C250 138 254 112 252 80Z" fill="#c9962f"/>', '<path d="M104 122C134 126 172 96 202 48 190 88 152 134 112 140 100 140 96 130 104 122Z" fill="#0003"/>'],
    sandals: ['M20 158C60 152 100 158 130 148 165 134 185 100 215 84 235 76 254 82 254 92 225 94 206 112 184 136 162 160 140 168 110 168L30 168C18 168 14 162 20 158Z',
      `<path d="M222 98C234 114 236 142 238 171L247 171C249 140 254 114 254 88Z" fill="#c9962f"/><path d="M44 156C54 124 80 116 104 154L92 157C78 134 64 136 58 157Z" fill="${c}"/><path d="M212 88C200 60 206 44 222 38 240 34 254 46 252 88L242 86C244 58 236 48 226 50 216 54 214 66 222 84Z" fill="${c}"/><circle cx="210" cy="56" r="6" fill="#c9962f"/>`, ''],
    flats: ['M20 152C44 132 78 126 104 122 124 142 178 140 214 112 238 102 262 106 268 124 274 142 272 156 262 160L40 164C20 164 12 158 20 152Z',
      '<path d="M24 162H266V171H34C26 171 22 167 24 162Z" fill="#5a4032"/>', '<path d="M106 123C126 142 178 140 214 113 196 146 124 152 100 136Z" fill="#0003"/><path d="M84 128C70 116 58 122 62 132 66 140 78 136 84 130 86 142 100 144 102 134 102 124 92 122 84 128Z" fill="#c9962f"/>'],
    sneakers: ['M22 146C30 122 74 118 104 92L142 58C156 72 186 72 204 54 226 52 250 62 256 84 266 104 272 132 268 152L26 154Z',
      '<path d="M20 146H272C276 160 270 172 256 172H36C20 172 14 158 20 146Z" fill="#fff" stroke="#0002" stroke-width="2"/><path d="M24 160H270" stroke="#0002" stroke-width="2"/>', '<path d="M104 94L128 112M118 82L142 100M130 70L156 88" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M150 146C176 130 204 112 226 74 236 104 224 132 190 146Z" fill="#fff8"/>'],
    boots: ['M24 156C44 138 84 134 116 112 132 96 138 60 138 14L222 14C222 50 230 80 232 112 232 126 226 134 216 134 196 134 184 146 160 164L40 166C20 166 16 162 24 156Z',
      '<path d="M190 138C202 146 204 158 204 171H230C230 152 234 134 232 112Z" fill="#5a4032"/><path d="M22 160L164 160 160 171H34C22 171 18 166 22 160Z" fill="#5a4032"/>', '<path d="M138 14H222V26H138Z" fill="#0002"/><path d="M178 30L176 104" stroke="#c9962f" stroke-width="4"/>'],
    wedges: ['M24 142C46 118 84 118 104 104 134 116 172 92 202 54 222 40 246 48 250 66 254 80 252 92 244 98 214 100 184 128 150 142L36 150C22 150 18 148 24 142Z',
      '<path d="M22 146C70 150 130 150 162 132 190 116 214 98 250 88L254 171H32C22 171 18 156 22 146Z" fill="#d9b277"/><path d="M30 158H252M150 146H252M196 122H251" stroke="#a87a3c" stroke-width="3" stroke-dasharray="7 5"/>', '<path d="M106 105C136 116 172 92 202 55 190 96 146 124 112 122Z" fill="#0003"/>']
  };
  const [d, under, over] = S[type] || S.heels;
  return `<svg viewBox="0 0 290 190" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></linearGradient></defs><ellipse cx="146" cy="174" rx="130" ry="6" fill="#0002"/>${under}<path d="${d}" fill="${c}"/><path d="${d}" fill="url(#${id})"/>${over}</svg>`;
}
const colorImg = (p, c) => imgUrl(p.color_images?.[c]) ? p.color_images[c] : p.image_url;
const picture = (p, color, name) => imgUrl(colorImg(p, name)) ? `<img src="${imgUrl(colorImg(p, name))}" alt="" loading="lazy">` : shoe(p.category, color || p.variants.find(v => v.active !== false)?.hex);
const uniq = a => [...new Set(a)];
const sizeSort = (a, b) => a.localeCompare(b, 'en', {numeric: true});
const SHOES = ['heels', 'sandals', 'flats', 'sneakers', 'boots', 'wedges'], CATS = [...SHOES, 'dress', 'tops', 'bottoms', 'bags', 'accessories', 'beauty', 'other'];
const sizesFor = c => SHOES.includes(c) ? '36 37 38 39 40' : ['dress', 'tops', 'bottoms'].includes(c) ? 'S M L XL' : 'ฟรีไซซ์';
