// หน้าร้านสำหรับลูกค้า
const L = {
  th: {track: 'ติดตามออเดอร์', cart: 'ตะกร้า', tag: 'รองเท้าแฟชั่นผู้หญิง เลือกสี เลือกไซซ์ สั่งได้เลย', shopNow: 'เลือกรองเท้า', all: 'ทั้งหมด', heels: 'ส้นสูง', sandals: 'รัดส้น', flats: 'คัทชู', sneakers: 'ผ้าใบ', boots: 'บูท', wedges: 'ส้นเตารีด', title: 'รองเท้าของเรา', search: 'ค้นหาชื่อหรือรหัสรุ่น', none: 'ยังไม่มีสินค้าในหมวดนี้', sold: 'หมด', sale: 'ลดราคา', color: 'สี', size: 'ไซซ์', pick: 'เลือกไซซ์ก่อน', left: 'เหลือ {n} คู่', add: 'ใส่ตะกร้า', added: 'ใส่ตะกร้าแล้ว', empty: 'ตะกร้ายังว่าง', name: 'ชื่อผู้รับ', phone: 'เบอร์โทร (WhatsApp)', addr: 'ที่อยู่จัดส่ง หรือสาขาขนส่งที่สะดวกรับ', note: 'หมายเหตุ', pay: 'วิธีจ่ายเงิน', transfer: 'โอนเงิน', cod: 'เก็บเงินปลายทาง', cash: 'เงินสด', sub: 'ค่าสินค้า', ship: 'ค่าส่ง', free: 'ส่งฟรี', total: 'รวมทั้งหมด', order: 'ยืนยันสั่งซื้อ', done: 'สั่งซื้อสำเร็จ', yourNo: 'เลขออเดอร์ของคุณคือ', keep: 'เก็บเลขนี้ไว้ติดตามสถานะ', bank: 'โอนเงินเข้าบัญชี แล้วส่งสลิปพร้อมเลขออเดอร์ให้ร้าน', call: 'ร้านจะติดต่อกลับเพื่อยืนยันออเดอร์', orderNo: 'เลขออเดอร์', check: 'ตรวจสอบ', notFound: 'ไม่พบออเดอร์ ตรวจเลขและเบอร์โทรอีกครั้ง', st_new: 'รับออเดอร์', st_confirmed: 'ยืนยันแล้ว', st_packed: 'แพ็กแล้ว', st_shipping: 'กำลังส่ง', st_delivered: 'ได้รับแล้ว', st_cancelled: 'ออเดอร์ถูกยกเลิก', contact: 'ติดต่อร้าน', where: 'ที่ตั้งร้าน', delivery: 'การจัดส่ง', freeOver: 'ซื้อครบ {n} ส่งฟรี', staff: 'สำหรับทีมงาน', copy: 'คัดลอกเลขออเดอร์', copied: 'คัดลอกแล้ว', fail: 'ทำรายการไม่สำเร็จ กรุณาตรวจข้อมูลแล้วลองใหม่', out: 'สินค้าเหลือไม่พอ: ', many: 'สั่งได้ครั้งละไม่เกิน 20 คู่ กรุณาติดต่อร้าน'},
  lo: {track: 'ຕິດຕາມອໍເດີ', cart: 'ກະຕ່າ', tag: 'ເກີບແຟຊັ່ນແມ່ຍິງ ເລືອກສີ ເລືອກໄຊສ໌ ສັ່ງໄດ້ເລີຍ', shopNow: 'ເລືອກເກີບ', all: 'ທັງໝົດ', heels: 'ສົ້ນສູງ', sandals: 'ຮັດສົ້ນ', flats: 'ຄັດຊູ', sneakers: 'ຜ້າໃບ', boots: 'ບູດ', wedges: 'ສົ້ນເຕົາລີດ', title: 'ເກີບຂອງພວກເຮົາ', search: 'ຄົ້ນຫາຊື່ ຫຼື ລະຫັດ', none: 'ຍັງບໍ່ມີສິນຄ້າໃນໝວດນີ້', sold: 'ໝົດ', sale: 'ຫຼຸດລາຄາ', color: 'ສີ', size: 'ໄຊສ໌', pick: 'ເລືອກໄຊສ໌ກ່ອນ', left: 'ເຫຼືອ {n} ຄູ່', add: 'ໃສ່ກະຕ່າ', added: 'ໃສ່ກະຕ່າແລ້ວ', empty: 'ກະຕ່າຍັງຫວ່າງ', name: 'ຊື່ຜູ້ຮັບ', phone: 'ເບີໂທ (WhatsApp)', addr: 'ທີ່ຢູ່ຈັດສົ່ງ ຫຼື ສາຂາຂົນສົ່ງ', note: 'ໝາຍເຫດ', pay: 'ວິທີຈ່າຍເງິນ', transfer: 'ໂອນເງິນ', cod: 'ເກັບເງິນປາຍທາງ', cash: 'ເງິນສົດ', sub: 'ຄ່າສິນຄ້າ', ship: 'ຄ່າສົ່ງ', free: 'ສົ່ງຟຣີ', total: 'ລວມທັງໝົດ', order: 'ຢືນຢັນສັ່ງຊື້', done: 'ສັ່ງຊື້ສຳເລັດ', yourNo: 'ເລກອໍເດີຂອງທ່ານແມ່ນ', keep: 'ເກັບເລກນີ້ໄວ້ຕິດຕາມສະຖານະ', bank: 'ໂອນເງິນເຂົ້າບັນຊີ ແລ້ວສົ່ງສະລິບພ້ອມເລກອໍເດີໃຫ້ຮ້ານ', call: 'ຮ້ານຈະຕິດຕໍ່ກັບເພື່ອຢືນຢັນອໍເດີ', orderNo: 'ເລກອໍເດີ', check: 'ກວດສອບ', notFound: 'ບໍ່ພົບອໍເດີ ກວດເລກ ແລະ ເບີໂທອີກຄັ້ງ', st_new: 'ຮັບອໍເດີ', st_confirmed: 'ຢືນຢັນແລ້ວ', st_packed: 'ແພັກແລ້ວ', st_shipping: 'ກຳລັງສົ່ງ', st_delivered: 'ໄດ້ຮັບແລ້ວ', st_cancelled: 'ອໍເດີຖືກຍົກເລີກ', contact: 'ຕິດຕໍ່ຮ້ານ', where: 'ທີ່ຕັ້ງຮ້ານ', delivery: 'ການຈັດສົ່ງ', freeOver: 'ຊື້ຄົບ {n} ສົ່ງຟຣີ', staff: 'ສຳລັບທີມງານ', copy: 'ຄັດລອກເລກອໍເດີ', copied: 'ຄັດລອກແລ້ວ', fail: 'ເຮັດລາຍການບໍ່ສຳເລັດ ກະລຸນາກວດຂໍ້ມູນແລ້ວລອງໃໝ່', out: 'ສິນຄ້າເຫຼືອບໍ່ພໍ: ', many: 'ສັ່ງໄດ້ຄັ້ງລະບໍ່ເກີນ 20 ຄູ່ ກະລຸນາຕິດຕໍ່ຮ້ານ'},
  en: {track: 'Track order', cart: 'Cart', tag: "Women's fashion shoes. Pick your colour and size, then order.", shopNow: 'Shop shoes', all: 'All', heels: 'Heels', sandals: 'Sandals', flats: 'Flats', sneakers: 'Sneakers', boots: 'Boots', wedges: 'Wedges', title: 'Our shoes', search: 'Search name or code', none: 'Nothing in this category yet', sold: 'Sold out', sale: 'Sale', color: 'Colour', size: 'Size', pick: 'Choose a size', left: '{n} pairs left', add: 'Add to cart', added: 'Added to cart', empty: 'Your cart is empty', name: 'Recipient name', phone: 'Phone (WhatsApp)', addr: 'Delivery address or courier branch', note: 'Note', pay: 'Payment', transfer: 'Bank transfer', cod: 'Cash on delivery', cash: 'Cash', sub: 'Items', ship: 'Delivery', free: 'Free', total: 'Total', order: 'Place order', done: 'Order placed', yourNo: 'Your order number is', keep: 'Keep it to track your order', bank: 'Transfer to this account, then send the slip and order number to the shop', call: 'The shop will contact you to confirm', orderNo: 'Order number', check: 'Check', notFound: 'Order not found. Check the number and phone.', st_new: 'Received', st_confirmed: 'Confirmed', st_packed: 'Packed', st_shipping: 'On the way', st_delivered: 'Delivered', st_cancelled: 'Order cancelled', contact: 'Contact', where: 'Visit us', delivery: 'Delivery', freeOver: 'Free delivery from {n}', staff: 'Staff', copy: 'Copy order number', copied: 'Copied', fail: 'Something went wrong. Check the details and try again.', out: 'Not enough stock: ', many: 'Up to 20 pairs per order. Please contact the shop.'}
};
let lang = mem.get('lbl-lang', 'th'), cur = mem.get('lbl-cur', 'LAK'), cart = mem.get('lbl-cart', []), cat = 'all', query = '', SET, PRODS = [];
const t = (k, n) => (L[lang]?.[k] ?? L.th[k] ?? k).replace('{n}', n);
const shopErr = e => { const m = String(e?.message); return m.includes('out_of_stock') ? t('out') + (m.split('out_of_stock:')[1] || '') : m.includes('too_many') ? t('many') : t('fail') };
const pname = p => lang === 'lo' && p.name_lo ? p.name_lo : p.name;
const live = p => p.variants.filter(v => v.active);
const find = vid => { for (const p of PRODS) { const v = live(p).find(v => v.id === vid); if (v) return [v, p] } return null };
const show = lak => money(lak, SET, cur);
const saveCart = () => { mem.set('lbl-cart', cart); const b = $('#cartN'); if (b) b.textContent = cart.reduce((a, i) => a + i.qty, 0) };

async function loadShop() {
  [SET, PRODS] = await Promise.all([api.settings(), api.products()]);
  PRODS = PRODS.filter(p => p.active);
  cart = cart.filter(i => find(i.variant_id)).map(i => ({...i, qty: Math.min(i.qty, find(i.variant_id)[0].stock)})).filter(i => i.qty > 0);
}
function renderShop() {
  document.body.className = ''; document.documentElement.lang = lang;
  const s = SET, wa = cleanPhone(s.whatsapp).replace('+', '');
  $('#app').innerHTML = `${api.demo ? `<div class="demo"><div class="w">โหมดทดลอง: สินค้าและออเดอร์เป็นข้อมูลตัวอย่าง เก็บไว้ในเครื่องนี้เท่านั้น ยังไม่มีการสั่งซื้อจริง</div></div>` : ''}
  <header class="top"><div class="w">
    <button class="name" data-act="home">LERD BOR LA <i>Review</i></button>
    <select id="lang" aria-label="ภาษา">${[['th', 'ไทย'], ['lo', 'ລາວ'], ['en', 'EN']].map(([v, n]) => `<option value="${v}"${v === lang ? ' selected' : ''}>${n}</option>`).join('')}</select>
    <select id="cur" aria-label="สกุลเงิน">${[['LAK', '₭ กีบ'], ['THB', '฿ บาท'], ['USD', '$ ดอลลาร์']].map(([v, n]) => `<option value="${v}"${v === cur ? ' selected' : ''}>${lang === 'th' ? n : CUR[v] + ' ' + v}</option>`).join('')}</select>
    <button class="trk" data-act="track">${t('track')}</button>
    <button class="main" data-act="cart">${t('cart')} <span id="cartN"></span></button>
  </div></header>
  <section class="hero"><div class="l"><img src="img/logo.png" alt="LERD BOR LA Review"><p>${t('tag')}</p><div class="row"><button class="main" data-act="shop">${t('shopNow')}</button><button data-act="track">${t('track')}</button></div></div><div class="r">${shoe('heels', '#f4e3c8')}</div></section>
  <section class="w bar stackv" id="list"><div class="row sp"><h1>${t('title')}</h1><input id="q" type="search" placeholder="${t('search')}" aria-label="${t('search')}" value="${esc(query)}"></div>
    <div class="chips">${['all', ...CATS.filter(c => PRODS.some(p => p.category === c))].map(c => `<button data-cat="${c}" class="${c === cat ? 'on' : ''}">${t(c)}</button>`).join('')}</div></section>
  <main class="w grid" id="grid"></main>
  <footer class="info"><div class="w g2">
    ${s.phone || wa || /^https:\/\//.test(s.facebook) ? `<div><h2>${t('contact')}</h2><p>${esc(s.phone)}</p>${wa ? `<p><a href="https://wa.me/${esc(wa)}" target="_blank" rel="noopener">WhatsApp</a></p>` : ''}${/^https:\/\//.test(s.facebook) ? `<p><a href="${esc(s.facebook)}" target="_blank" rel="noopener">Facebook</a></p>` : ''}</div>` : ''}
    ${s.address ? `<div><h2>${t('where')}</h2><p style="white-space:pre-line">${esc(s.address)}</p></div>` : ''}
    <div><h2>${t('delivery')}</h2><p>${t('ship')} ${show(s.shipping_lak)}</p>${+s.free_ship_lak ? `<p>${t('freeOver', show(s.free_ship_lak))}</p>` : ''}</div>
  </div></footer>`;
  drawGrid(); saveCart();
}
function drawGrid() {
  const q = query.trim().toLowerCase(), list = PRODS.filter(p => (cat === 'all' || p.category === cat) && (!q || [p.name, p.name_lo, p.code].join(' ').toLowerCase().includes(q)));
  $('#grid').innerHTML = list.map(p => {
    const vs = live(p), out = !vs.some(v => v.stock > 0), dots = uniq(vs.map(v => hex(v.hex)));
    return `<button class="card" data-prod="${p.id}"><span class="pic">${picture(p)}${out ? `<em>${t('sold')}</em>` : p.old_price_lak ? `<em>${t('sale')}</em>` : ''}</span><span class="dots">${dots.map(c => `<i style="background:${c}"></i>`).join('')}</span><span>${esc(pname(p))}</span><span class="price">${show(p.price_lak)}${p.old_price_lak ? `<s>${show(p.old_price_lak)}</s>` : ''}</span></button>`;
  }).join('') || `<p class="empty">${t('none')}</p>`;
}
function productDlg(p, color, size) {
  const vs = live(p), colors = uniq(vs.map(v => v.color));
  color ||= (vs.find(v => v.stock > 0) || vs[0])?.color;
  const mine = vs.filter(v => v.color === color).sort((a, b) => sizeSort(a.size, b.size)), v = mine.find(v => v.size === size);
  const d = dialog(`${head(pname(p))}<div class="pd"><div class="pic">${picture(p, mine[0]?.hex)}</div><div class="stackv">
    <p class="price">${show(p.price_lak)}${p.old_price_lak ? `<s>${show(p.old_price_lak)}</s>` : ''}</p><p class="mute sm">${esc(p.code)}${p.description ? ' · ' + esc(p.description) : ''}</p>
    <div class="stackv"><span>${t('color')}: <b>${esc(color)}</b></span><div class="opt">${colors.map(c => `<button data-c="${esc(c)}" class="${c === color ? 'on' : ''}" aria-pressed="${c === color}"><i style="background:${hex(vs.find(v => v.color === c).hex)}"></i>${esc(c)}</button>`).join('')}</div></div>
    <div class="stackv"><span>${t('size')}</span><div class="opt">${mine.map(m => `<button data-s="${esc(m.size)}" class="${m === v ? 'on' : ''}" aria-pressed="${m === v}"${m.stock ? '' : ' disabled'}>${esc(m.size)}</button>`).join('')}</div>
    <span class="sm mute">${v ? (v.stock <= +SET.low_stock ? t('left', v.stock) : '&nbsp;') : t('pick')}</span></div>
    <button class="main" id="addBtn"${v ? '' : ' disabled'}>${t('add')}</button></div></div>`);
  $$('[data-c]', d).forEach(b => b.onclick = () => productDlg(p, b.dataset.c, size));
  $$('[data-s]', d).forEach(b => b.onclick = () => productDlg(p, color, b.dataset.s));
  $('#addBtn').onclick = () => {
    const i = cart.find(i => i.variant_id === v.id); if (i) i.qty = Math.min(i.qty + 1, v.stock); else cart.push({variant_id: v.id, qty: 1});
    saveCart(); closeDlg(); toast(t('added'));
  };
}
let draft = mem.get('lbl-who', {});
function cartDlg() {
  if (!cart.length) return dialog(head(t('cart')) + `<p class="empty">${t('empty')}</p>`, true);
  const rows = cart.map(i => ({...i, x: find(i.variant_id)}));
  const sub = rows.reduce((a, r) => a + r.qty * r.x[1].price_lak, 0), ship = +SET.free_ship_lak && sub >= +SET.free_ship_lak ? 0 : +SET.shipping_lak;
  const d = dialog(`${head(t('cart'))}<div>${rows.map(({x: [v, p], qty}) => `<div class="li"><span class="pic">${picture(p, v.hex)}</span><div><b>${esc(pname(p))}</b><div class="sm mute">${esc(v.color)} · ${t('size')} ${esc(v.size)} · ${show(p.price_lak)}</div></div><div class="qty"><button data-q="-1" data-v="${v.id}" aria-label="ลด">−</button><b>${qty}</b><button data-q="1" data-v="${v.id}" aria-label="เพิ่ม"${qty >= v.stock ? ' disabled' : ''}>+</button></div></div>`).join('')}</div>
    <div class="sum num"><span>${t('sub')}</span><span>${show(sub)}</span><span>${t('ship')}</span><span>${ship ? show(ship) : t('free')}</span><span class="t">${t('total')}</span><span class="t">${show(sub + ship)}</span></div>
    <form class="stackv" id="co">
      <label class="f">${t('name')}<input name="name" id="co-name" required minlength="2" autocomplete="name" value="${esc(draft.name)}"></label>
      <label class="f">${t('phone')}<input name="phone" id="co-phone" required type="tel" autocomplete="tel" pattern="[0-9+ \\-]{8,}" value="${esc(draft.phone)}"></label>
      <label class="f">${t('addr')}<textarea name="address" id="co-address" required minlength="5">${esc(draft.address)}</textarea></label>
      <label class="f">${t('note')}<input name="note" id="co-note"></label>
      <label class="f">${t('pay')}<select name="pay_method" id="co-pay"><option value="transfer">${t('transfer')}</option><option value="cod">${t('cod')}</option></select></label>
      <p class="err" role="alert"></p><button class="main">${t('order')} · ${show(sub + ship)}</button></form>`, true);
  $$('[data-q]', d).forEach(b => b.onclick = () => { const i = cart.find(i => i.variant_id === +b.dataset.v); i.qty += +b.dataset.q; cart = cart.filter(i => i.qty > 0); saveCart(); cartDlg() });
  const f = $('#co');
  f.oninput = () => { const {name, phone, address} = formData(f); draft = {name, phone, address}; mem.set('lbl-who', draft) };
  f.onsubmit = e => {
    e.preventDefault();
    busy(e.submitter, async () => {
      const o = await api.placeOrder({...formData(f), currency: cur, items: cart.map(i => ({variant_id: i.variant_id, qty: i.qty}))});
      cart = []; saveCart(); await loadShop(); renderShop();
      doneDlg(o);
    }, shopErr);
  };
}
function doneDlg(o) {
  const d = dialog(`${head(t('done'))}<p>${t('yourNo')}</p><p style="font-size:40px;font-weight:700;color:var(--pink)">${esc(o.no)}</p><p class="price">${t('total')} ${fmt(o.total_cur, o.currency)}</p>
    ${o.pay_method === 'transfer' ? `<p>${t('bank')}</p>${SET.bank_info ? `<div class="box">${esc(SET.bank_info)}</div>` : ''}` : `<p>${t('call')}</p>`}<p class="mute sm">${t('keep')}</p><button id="cp">${t('copy')}</button>`, true);
  $('#cp', d).onclick = () => navigator.clipboard?.writeText(o.no).then(() => toast(t('copied')), () => {});
}
function trackDlg() {
  const d = dialog(`${head(t('track'))}<form class="stackv" id="tk"><label class="f">${t('orderNo')}<input name="no" id="tk-no" required placeholder="LB1001"></label><label class="f">${t('phone')}<input name="phone" id="tk-phone" type="tel" required value="${esc(draft.phone)}"></label><button class="main">${t('check')}</button></form><div id="tkr" class="stackv" aria-live="polite"></div>`, true);
  $('#tk', d).onsubmit = e => {
    e.preventDefault(); const {no, phone} = formData(e.target);
    busy(e.submitter, async () => {
      const o = await api.track(no, phone), steps = ['new', 'confirmed', 'packed', 'shipping', 'delivered'];
      $('#tkr').innerHTML = !o ? `<p class="err">${t('notFound')}</p>` : `${o.status === 'cancelled' ? `<p class="err">${t('st_cancelled')}</p>` : `<div class="steps">${steps.map((s, i) => `<span class="${i <= steps.indexOf(o.status) ? 'd' : ''}">${t('st_' + s)}</span>`).join('')}</div>`}
        <div>${o.items.map(i => `<p>${esc(i.name)} · ${esc(i.color)} · ${t('size')} ${esc(i.size)} × ${i.qty}</p>`).join('')}</div><p class="price">${fmt(o.total_cur, o.currency)}</p>${o.courier || o.tracking ? `<p class="box">${esc([o.courier, o.tracking].filter(Boolean).join(' · '))}</p>` : ''}`;
    }, shopErr);
  };
}
