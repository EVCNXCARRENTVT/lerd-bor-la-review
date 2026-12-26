// สลับหน้าร้านกับหลังบ้านด้วย # ท้ายลิงก์
const api = (LBL.demo || location.search.includes('demo')) ? demoApi() : liveApi(LBL);
async function route() {
  try {
    if ($('#dlg').open) closeDlg();
    if (api.recovery) renderNewPassword();
    else if (api.linkError) { api.linkError = ''; history.replaceState(null, '', location.pathname + '#admin'); await renderAdmin(); toast('ลิงก์หมดอายุหรือใช้ไปแล้ว กด "ลืมรหัสผ่าน" อีกครั้ง', true) }
    else if (location.hash.startsWith('#admin')) await renderAdmin(); else { await loadShop(); renderShop(); const to = PRODS.find(p => `#p-${p.id}` === location.hash && p.active); if (to) productDlg(to) }
    scrollTo(0, 0);
  } catch (e) {
    console.error(e);
    $('#app').innerHTML = `<div class="boot"><p>เปิดร้านไม่สำเร็จ กรุณาลองใหม่</p><button data-act="reload">โหลดใหม่</button></div>`;
  }
}
document.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return;
  const {act: a, cat: c, prod, tab} = b.dataset;
  if (c) { cat = c; $$('[data-cat]').forEach(x => x.classList.toggle('on', x.dataset.cat === cat)); if ($('#catName')) { $('#catName').textContent = t(cat); $('.catbox').open = false } drawGrid() }
  else if (prod) productDlg(PRODS.find(p => p.id === +prod));
  else if (tab) location.hash = 'admin-' + tab;
  else if (a === 'cart') cartDlg();
  else if (a === 'track') trackDlg();
  else if (a === 'account') accountDlg();
  else if (a === 'shop') $('#list').scrollIntoView({behavior: 'smooth'});
  else if (a === 'home') location.hash = '';
  else if (a === 'staff') location.hash = 'admin';
  else if (a === 'reload') route();
  else if (a === 'reset') { api.reset(); route(); toast('ล้างข้อมูลแล้ว') }
  else if (a === 'out') { await api.signOut(); route() }
});
document.addEventListener('input', e => { if (e.target.id === 'q') { query = e.target.value; drawGrid() } });
document.addEventListener('change', e => {
  if (e.target.id === 'lang') { lang = e.target.value; mem.set('lbl-lang', lang); renderShop() }
  if (e.target.id === 'cur') { cur = e.target.value; mem.set('lbl-cur', cur); renderShop() }
  if (e.target.id === 'demoRole') { api.setRole(e.target.value); if (location.hash === '#admin') route(); else location.hash = 'admin' }
});
addEventListener('hashchange', route);
route();
