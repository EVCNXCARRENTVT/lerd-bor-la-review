// หน้าสินค้า ตะกร้า ที่อยู่จัดส่ง และบัญชีลูกค้า
Object.assign(M.th, {orderPage: 'สั่งซื้อผ่านโพสต์ในเพจ', account: 'บัญชีของฉัน', buy: 'สั่งซื้อเลย', reviews: 'รีวิวจากลูกค้า', noReview: 'ยังไม่มีรีวิว', onlyBuyer: 'รีวิวได้หลังจากสั่งซื้อและได้รับของแล้ว', write: 'เขียนรีวิว', score: 'ให้คะแนน', comment: 'ความเห็น', send: 'ส่งรีวิว', thanks: 'ขอบคุณสำหรับรีวิว', next: 'กรอกที่อยู่จัดส่ง', back: 'กลับไปตะกร้า', shipTo: 'ที่อยู่จัดส่ง', login: 'เข้าสู่ระบบ', register: 'สมัครสมาชิก', pin: 'รหัสผ่าน (อย่างน้อย 6 ตัว)', logout: 'ออกจากระบบ', save: 'บันทึก', saved: 'บันทึกแล้ว', myOrders: 'ออเดอร์ของฉัน', noOrders: 'ยังไม่มีออเดอร์ ออเดอร์ที่สั่งหลังเข้าสู่ระบบจะแสดงที่นี่', byNo: 'เช็กด้วยเลขออเดอร์', forgot: 'ลืมรหัส กรุณาติดต่อร้าน', phone_used: 'เบอร์นี้สมัครแล้ว กรุณาเข้าสู่ระบบ', bad_login: 'เบอร์หรือรหัสผ่านไม่ถูกต้อง', locked: 'ใส่รหัสผิดหลายครั้ง กรุณารอ 15 นาที', see: 'ดูสถานะในบัญชีของฉัน'});
Object.assign(M.lo, {orderPage: 'ສັ່ງຊື້ຜ່ານໂພສໃນເພຈ', account: 'ບັນຊີຂອງຂ້ອຍ', buy: 'ສັ່ງຊື້ເລີຍ', reviews: 'ຄຳຕິຊົມຈາກລູກຄ້າ', noReview: 'ຍັງບໍ່ມີຄຳຕິຊົມ', onlyBuyer: 'ຕິຊົມໄດ້ຫຼັງຈາກສັ່ງຊື້ ແລະ ໄດ້ຮັບເຄື່ອງແລ້ວ', write: 'ຂຽນຄຳຕິຊົມ', score: 'ໃຫ້ຄະແນນ', comment: 'ຄວາມເຫັນ', send: 'ສົ່ງ', thanks: 'ຂອບໃຈສຳລັບຄຳຕິຊົມ', next: 'ໃສ່ທີ່ຢູ່ຈັດສົ່ງ', back: 'ກັບໄປກະຕ່າ', shipTo: 'ທີ່ຢູ່ຈັດສົ່ງ', login: 'ເຂົ້າສູ່ລະບົບ', register: 'ສະໝັກສະມາຊິກ', pin: 'ລະຫັດຜ່ານ (ຢ່າງໜ້ອຍ 6 ຕົວ)', logout: 'ອອກຈາກລະບົບ', save: 'ບັນທຶກ', saved: 'ບັນທຶກແລ້ວ', myOrders: 'ອໍເດີຂອງຂ້ອຍ', noOrders: 'ຍັງບໍ່ມີອໍເດີ ອໍເດີທີ່ສັ່ງຫຼັງເຂົ້າສູ່ລະບົບຈະສະແດງຢູ່ນີ້', byNo: 'ກວດດ້ວຍເລກອໍເດີ', forgot: 'ລືມລະຫັດ ກະລຸນາຕິດຕໍ່ຮ້ານ', phone_used: 'ເບີນີ້ສະໝັກແລ້ວ ກະລຸນາເຂົ້າສູ່ລະບົບ', bad_login: 'ເບີ ຫຼື ລະຫັດຜ່ານບໍ່ຖືກ', locked: 'ໃສ່ລະຫັດຜິດຫຼາຍຄັ້ງ ກະລຸນາລໍ 15 ນາທີ', see: 'ເບິ່ງສະຖານະໃນບັນຊີຂອງຂ້ອຍ'});
Object.assign(M.en, {orderPage: 'Order via our post', account: 'My account', buy: 'Buy now', reviews: 'Customer reviews', noReview: 'No reviews yet', onlyBuyer: 'You can review after your order is delivered', write: 'Write a review', score: 'Rating', comment: 'Comment', send: 'Send review', thanks: 'Thank you for your review', next: 'Delivery details', back: 'Back to cart', shipTo: 'Delivery address', login: 'Log in', register: 'Sign up', pin: 'Password (6+ characters)', logout: 'Log out', save: 'Save', saved: 'Saved', myOrders: 'My orders', noOrders: 'No orders yet. Orders placed while logged in appear here.', byNo: 'Track by order number', forgot: 'Forgot your password? Contact the shop', phone_used: 'This number is registered. Please log in', bad_login: 'Wrong phone or password', locked: 'Too many tries. Wait 15 minutes', see: 'See status in my account'});

const tok = () => mem.get('lbl-token', '');
const stars = n => `<span class="stars" aria-label="${n}/5">${'★'.repeat(Math.round(n))}<i>${'★'.repeat(5 - Math.round(n))}</i></span>`;
const rated = p => (p.reviews || []).filter(r => r.visible !== false);
const avg = l => l.reduce((a, r) => a + r.rating, 0) / l.length;

function productDlg(p, color, size, shot = 0) {
  const vs = live(p), colors = uniq(vs.map(v => v.color)), imgs = [p.image_url, ...(p.images || [])].filter(imgUrl), sale = priced(p), rv = rated(p);
  color ||= (vs.find(v => v.stock > 0) || vs[0])?.color;
  const mine = vs.filter(v => v.color === color).sort((a, b) => sizeSort(a.size, b.size)), v = mine.find(v => v.size === size), real = colors.some(c => c !== 'ตามรูป');
  const wa = cleanPhone(SET.whatsapp).replace('+', ''), url = LOOK.find(x => x.img === p.image_url)?.url || (/^https:\/\//.test(SET.facebook) ? SET.facebook : '');
  const d = dialog(`${head(pname(p))}<div class="pd"><div class="gal"><div class="pic">${imgs.length ? `<img src="${imgUrl(imgs[shot] || imgs[0])}" alt="${esc(pname(p))}">` : picture(p, mine[0]?.hex)}</div>
    ${imgs.length > 1 ? `<div class="thumbs">${imgs.map((u, i) => `<button data-shot="${i}" class="${i === shot ? 'on' : ''}" aria-label="${i + 1}"><img src="${imgUrl(u)}" alt=""></button>`).join('')}</div>` : ''}</div>
    <div class="stackv">${sale ? `<p class="price">${priceTag(p)}${p.old_price_lak ? `<s>${show(p.old_price_lak)}</s>` : ''}</p>` : ''}${rv.length ? `<p>${stars(avg(rv))} <b>${avg(rv).toFixed(1)}</b> <span class="mute sm">(${rv.length})</span></p>` : ''}<p class="mute sm">${esc(p.code)}${p.description ? ' · ' + esc(p.description) : ''}</p>
    ${real ? `<div class="stackv"><span>${t('color')}: <b>${esc(color)}</b></span><div class="opt">${colors.map(c => `<button data-c="${esc(c)}" class="${c === color ? 'on' : ''}" aria-pressed="${c === color}"><i style="background:${hex(vs.find(v => v.color === c).hex)}"></i>${esc(c)}</button>`).join('')}</div></div>` : ''}
    <div class="stackv"><span>${t('size')}</span><div class="opt">${mine.map(m => `<button data-s="${esc(m.size)}" class="${m === v ? 'on' : ''}" aria-pressed="${m === v}"${sale && !m.stock ? ' disabled' : ''}>${esc(m.size)}</button>`).join('')}</div>
    <span class="sm mute">${!sale ? '&nbsp;' : v ? (v.stock <= +SET.low_stock ? t('left', v.stock) : '&nbsp;') : mine.some(m => m.stock) ? t('pick') : t('sold')}</span></div>
    ${sale ? `<button class="main" id="addBtn"${v ? '' : ' disabled'}>${t('add')}</button><button id="buyBtn"${v ? '' : ' disabled'}>${tm('buy')}</button>`
      : `${url ? `<a class="go" href="${esc(url)}" target="_blank" rel="noopener">${tm('orderPage')}</a>` : ''}${wa ? `<a class="go alt" href="https://wa.me/${esc(wa)}" target="_blank" rel="noopener">WhatsApp</a>` : ''}`}</div></div>
    <section class="rv"><h3>${tm('reviews')}${rv.length ? ` (${rv.length})` : ''}</h3>${rv.map(r => `<div class="li1"><p>${stars(r.rating)} <b>${esc(r.name)}</b> <span class="mute sm">${when(r.created_at)}</span></p>${r.body ? `<p>${esc(r.body)}</p>` : ''}</div>`).join('') || `<p class="mute">${tm('noReview')}</p>`}<p class="mute sm">${tm('onlyBuyer')}</p></section>`);
  const again = (c, s, i) => { productDlg(p, c, s, i) };
  $$('[data-shot]', d).forEach(b => b.onclick = () => again(color, size, +b.dataset.shot));
  $$('[data-c]', d).forEach(b => b.onclick = () => again(b.dataset.c, size, shot));
  $$('[data-s]', d).forEach(b => b.onclick = () => again(color, b.dataset.s, shot));
  const put = () => { const i = cart.find(i => i.variant_id === v.id); if (i) i.qty = Math.min(i.qty + 1, v.stock); else cart.push({variant_id: v.id, qty: 1}); saveCart() };
  if (sale) {
    $('#addBtn', d).onclick = () => { put(); closeDlg(); toast(t('added')) };
    $('#buyBtn', d).onclick = () => { if (!cart.some(i => i.variant_id === v.id)) put(); checkoutDlg() };
  }
}

let draft = mem.get('lbl-who', {});
function totals() {
  const rows = cart.map(i => ({...i, x: find(i.variant_id)})).filter(r => r.x);
  const sub = rows.reduce((a, r) => a + r.qty * r.x[1].price_lak, 0), ship = +SET.free_ship_lak && sub >= +SET.free_ship_lak ? 0 : +SET.shipping_lak;
  return {rows, html: `<div class="sum num"><span>${t('sub')}</span><span>${show(sub)}</span><span>${t('ship')}</span><span>${ship ? show(ship) : t('free')}</span><span class="t">${t('total')}</span><span class="t">${show(sub + ship)}</span></div>`, all: sub + ship};
}
const lines = (rows, edit) => `<div>${rows.map(({x: [v, p], qty}) => `<div class="li"><span class="pic">${picture(p, v.hex)}</span><div><b>${esc(pname(p))}</b><div class="sm mute">${v.color === 'ตามรูป' ? '' : esc(v.color) + ' · '}${t('size')} ${esc(v.size)} · ${show(p.price_lak)}</div></div>${edit ? `<div class="qty"><button data-q="-1" data-v="${v.id}" aria-label="ลด">−</button><b>${qty}</b><button data-q="1" data-v="${v.id}" aria-label="เพิ่ม"${qty >= v.stock ? ' disabled' : ''}>+</button></div>` : `<b>× ${qty}</b>`}</div>`).join('')}</div>`;
function cartDlg() {
  const {rows, html} = totals();
  if (!rows.length) return dialog(head(t('cart')) + `<p class="empty">${t('empty')}</p>`, true);
  const d = dialog(`${head(t('cart'))}${lines(rows, true)}${html}<button class="main" id="next">${tm('next')}</button>`, true);
  $$('[data-q]', d).forEach(b => b.onclick = () => { const i = cart.find(i => i.variant_id === +b.dataset.v); i.qty += +b.dataset.q; cart = cart.filter(i => i.qty > 0); saveCart(); cartDlg() });
  $('#next', d).onclick = () => checkoutDlg();
}
async function checkoutDlg() {
  const {rows, html, all} = totals(); if (!rows.length) return cartDlg();
  const me = tok() ? await api.account(tok()).catch(() => null) : null;
  const who = {name: draft.name || me?.name, phone: draft.phone || me?.phone, address: draft.address || me?.address};
  const d = dialog(`${head(tm('shipTo'))}<button class="small" id="bk">‹ ${tm('back')}</button>${lines(rows)}
    <form class="stackv" id="co">
      <label class="f">${t('name')}<input name="name" id="co-name" required minlength="2" autocomplete="name" value="${esc(who.name)}"></label>
      <label class="f">${t('phone')}<input name="phone" id="co-phone" required type="tel" autocomplete="tel" pattern="[0-9+ \\-]{8,}" value="${esc(who.phone)}"></label>
      <label class="f">${t('addr')}<textarea name="address" id="co-address" required minlength="5">${esc(who.address)}</textarea></label>
      <label class="f">${t('note')}<input name="note" id="co-note"></label>
      <label class="f">${t('pay')}<select name="pay_method" id="co-pay"><option value="transfer">${t('transfer')}</option><option value="cod">${t('cod')}</option></select></label>
      ${html}<p class="err" role="alert"></p><button class="main">${t('order')} · ${show(all)}</button></form>`, true);
  $('#bk', d).onclick = () => cartDlg();
  const f = $('#co');
  f.oninput = () => { const {name, phone, address} = formData(f); draft = {name, phone, address}; mem.set('lbl-who', draft) };
  f.onsubmit = e => {
    e.preventDefault();
    busy(e.submitter, async () => {
      const o = await api.placeOrder({...formData(f), currency: cur, token: tok(), items: rows.map(r => ({variant_id: r.variant_id, qty: r.qty}))});
      cart = []; saveCart(); await loadShop(); renderShop();
      doneDlg(o);
    }, shopErr);
  };
}
function doneDlg(o) {
  const d = dialog(`${head(t('done'))}<p>${t('yourNo')}</p><p style="font-size:40px;font-weight:700;color:var(--pink)">${esc(o.no)}</p><p class="price">${t('total')} ${fmt(o.total_cur, o.currency)}</p>
    ${o.pay_method === 'transfer' ? `<p>${t('bank')}</p>${SET.bank_info ? `<div class="box">${esc(SET.bank_info)}</div>` : ''}` : `<p>${t('call')}</p>`}<p class="mute sm">${t('keep')}</p><button id="cp">${t('copy')}</button><button class="main" id="seeMe">${tok() ? tm('see') : tm('register')}</button>`, true);
  $('#cp', d).onclick = () => navigator.clipboard?.writeText(o.no).then(() => toast(t('copied')), () => {});
  $('#seeMe', d).onclick = () => accountDlg(!tok());
}

const statusBar = o => { const steps = ['new', 'confirmed', 'packed', 'shipping', 'delivered']; return o.status === 'cancelled' ? `<p class="err">${t('st_cancelled')}</p>` : `<div class="steps">${steps.map((s, i) => `<span class="${i <= steps.indexOf(o.status) ? 'd' : ''}">${t('st_' + s)}</span>`).join('')}</div>` };
const itemText = i => `${esc(i.name)} · ${i.color === 'ตามรูป' ? '' : esc(i.color) + ' · '}${t('size')} ${esc(i.size)} × ${i.qty}`;
const parcel = o => o.courier || o.tracking ? `<p class="box">${esc([o.courier, o.tracking].filter(Boolean).join(' · '))}</p>` : '';

async function accountDlg(signup = false) {
  const me = tok() ? await api.account(tok()).catch(() => null) : null;
  if (!me) { mem.set('lbl-token', ''); return loginDlg(signup) }
  const d = dialog(`${head(tm('account'))}<p class="mute">${esc(me.phone)}</p>
    <h3>${tm('myOrders')}</h3>${me.orders.map((o, n) => `<article class="myo stackv"><div class="row sp"><b>${esc(o.no)}</b><span class="mute sm">${when(o.created_at)}</span></div>${statusBar(o)}
      ${(o.items || []).map((i, k) => `<div class="row sp"><span>${itemText(i)}</span>${o.status === 'delivered' && !i.reviewed ? `<button class="small" data-rv="${n}|${k}">${tm('write')}</button>` : ''}</div>`).join('')}<p class="price">${fmt(o.total_cur, o.currency)}</p>${parcel(o)}</article>`).join('') || `<p class="empty">${tm('noOrders')}</p>`}
    <form class="stackv" id="pr"><h3>${tm('shipTo')}</h3><label class="f">${t('name')}<input name="name" id="pr-name" required minlength="2" value="${esc(me.name)}"></label><label class="f">${t('addr')}<textarea name="address" id="pr-address">${esc(me.address)}</textarea></label><p class="err" role="alert"></p><button>${tm('save')}</button></form>
    <button id="lo">${tm('logout')}</button>`, true);
  $('#pr', d).onsubmit = e => { e.preventDefault(); const f = formData(e.target); busy(e.submitter, async () => { await api.saveAccount(tok(), f.name, f.address); draft = {...draft, name: f.name, address: f.address}; mem.set('lbl-who', draft); toast(tm('saved')) }, shopErr) };
  $('#lo', d).onclick = async () => { await api.logout(tok()).catch(() => {}); mem.set('lbl-token', ''); draft = {}; mem.set('lbl-who', draft); closeDlg() };
  $$('[data-rv]', d).forEach(b => b.onclick = () => { const [n, k] = b.dataset.rv.split('|'); reviewDlg(me, me.orders[n], me.orders[n].items[k]) });
}
function loginDlg(signup) {
  const d = dialog(`${head(signup ? tm('register') : tm('login'))}<form class="stackv" id="ac">
    ${signup ? `<label class="f">${t('name')}<input name="name" id="ac-name" required minlength="2" autocomplete="name" value="${esc(draft.name)}"></label>` : ''}
    <label class="f">${t('phone')}<input name="phone" id="ac-phone" type="tel" required autocomplete="tel" pattern="[0-9+ \\-]{8,}" value="${esc(draft.phone)}"></label>
    <label class="f">${tm('pin')}<input name="pin" id="ac-pin" type="password" required minlength="6" maxlength="60" autocomplete="${signup ? 'new-password' : 'current-password'}"></label>
    <p class="err" role="alert"></p><button class="main">${signup ? tm('register') : tm('login')}</button></form>
    <button id="sw">${signup ? tm('login') : tm('register')}</button><button class="small" id="byNo">${tm('byNo')}</button>${signup ? '' : `<p class="mute sm">${tm('forgot')}</p>`}`, true);
  $('#sw', d).onclick = () => loginDlg(!signup);
  $('#byNo', d).onclick = () => trackDlg();
  $('#ac', d).onsubmit = e => {
    e.preventDefault(); const f = formData(e.target);
    busy(e.submitter, async () => {
      const r = signup ? await api.register(f.name, f.phone, f.pin) : await api.login(f.phone, f.pin);
      if (r.error) throw new Error(r.error);
      mem.set('lbl-token', r.token); await accountDlg();
    }, shopErr);
  };
}
function reviewDlg(me, o, item) {
  const d = dialog(`${head(tm('write'))}<p>${esc(item.name)}</p><form class="stackv" id="rf">
    <label class="f">${tm('score')}<select name="rating" id="rf-r">${[5, 4, 3, 2, 1].map(n => `<option value="${n}">${'★'.repeat(n)}</option>`).join('')}</select></label>
    <label class="f">${t('name')}<input name="name" id="rf-n" required maxlength="40" value="${esc(me.name)}"></label>
    <label class="f">${tm('comment')}<textarea name="body" id="rf-b" maxlength="500"></textarea></label><p class="err" role="alert"></p><button class="main">${tm('send')}</button></form>`, true);
  $('#rf', d).onsubmit = e => {
    e.preventDefault(); const f = formData(e.target);
    busy(e.submitter, async () => { await api.addReview({...f, rating: +f.rating, no: o.no, phone: o.phone, product_id: item.product_id}); await loadShop(); renderShop(); toast(tm('thanks')); await accountDlg() }, shopErr);
  };
}
function trackDlg() {
  const d = dialog(`${head(t('track'))}<form class="stackv" id="tk"><label class="f">${t('orderNo')}<input name="no" id="tk-no" required placeholder="LB1001"></label><label class="f">${t('phone')}<input name="phone" id="tk-phone" type="tel" required value="${esc(draft.phone)}"></label><button class="main">${t('check')}</button></form><div id="tkr" class="stackv" aria-live="polite"></div>`, true);
  $('#tk', d).onsubmit = e => {
    e.preventDefault(); const {no, phone} = formData(e.target);
    busy(e.submitter, async () => {
      const o = await api.track(no, phone);
      $('#tkr').innerHTML = !o ? `<p class="err">${t('notFound')}</p>` : `${statusBar(o)}<div>${o.items.map(i => `<p>${itemText(i)}</p>`).join('')}</div><p class="price">${fmt(o.total_cur, o.currency)}</p>${parcel(o)}`;
    }, shopErr);
  };
}
