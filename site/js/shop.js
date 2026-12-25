// หน้าร้านสำหรับลูกค้า
const L = {
  th: {track: 'ติดตามออเดอร์', cart: 'ตะกร้า', tag: 'แฟชั่นผู้หญิง เลือกสี เลือกไซซ์ สั่งได้เลย', shopNow: 'เลือกสินค้า', all: 'ทั้งหมด', heels: 'ส้นสูง', sandals: 'รัดส้น', flats: 'คัทชู', sneakers: 'ผ้าใบ', boots: 'บูท', wedges: 'ส้นเตารีด', dress: 'เดรส', tops: 'เสื้อ', bottoms: 'กางเกง/กระโปรง', bags: 'กระเป๋า', accessories: 'เครื่องประดับ', beauty: 'ความงาม', other: 'อื่น ๆ', title: 'สินค้าของเรา', search: 'ค้นหาชื่อหรือรหัสรุ่น', none: 'ยังไม่มีสินค้าในหมวดนี้', sold: 'หมด', sale: 'ลดราคา', color: 'สี', size: 'ไซซ์', pick: 'เลือกไซซ์ก่อน', left: 'เหลือ {n} ชิ้น', add: 'ใส่ตะกร้า', added: 'ใส่ตะกร้าแล้ว', empty: 'ตะกร้ายังว่าง', name: 'ชื่อผู้รับ', phone: 'เบอร์โทร (WhatsApp)', addr: 'ที่อยู่จัดส่ง หรือสาขาขนส่งที่สะดวกรับ', note: 'หมายเหตุ', pay: 'วิธีจ่ายเงิน', transfer: 'โอนเงิน', cod: 'เก็บเงินปลายทาง', cash: 'เงินสด', sub: 'ค่าสินค้า', ship: 'ค่าส่ง', free: 'ส่งฟรี', total: 'รวมทั้งหมด', order: 'ยืนยันสั่งซื้อ', done: 'สั่งซื้อสำเร็จ', yourNo: 'เลขออเดอร์ของคุณคือ', keep: 'เก็บเลขนี้ไว้ติดตามสถานะ', bank: 'โอนเงินเข้าบัญชี แล้วส่งสลิปพร้อมเลขออเดอร์ให้ร้าน', call: 'ร้านจะติดต่อกลับเพื่อยืนยันออเดอร์', orderNo: 'เลขออเดอร์', check: 'ตรวจสอบ', notFound: 'ไม่พบออเดอร์ ตรวจเลขและเบอร์โทรอีกครั้ง', st_new: 'รับออเดอร์', st_confirmed: 'ยืนยันแล้ว', st_packed: 'แพ็กแล้ว', st_shipping: 'กำลังส่ง', st_delivered: 'ได้รับแล้ว', st_cancelled: 'ออเดอร์ถูกยกเลิก', contact: 'ติดต่อร้าน', where: 'ที่ตั้งร้าน', delivery: 'การจัดส่ง', freeOver: 'ซื้อครบ {n} ส่งฟรี', staff: 'สำหรับทีมงาน', copy: 'คัดลอกเลขออเดอร์', copied: 'คัดลอกแล้ว', fail: 'ทำรายการไม่สำเร็จ กรุณาตรวจข้อมูลแล้วลองใหม่', out: 'สินค้าเหลือไม่พอ: ', many: 'สั่งได้ครั้งละไม่เกิน 20 ชิ้น กรุณาติดต่อร้าน'},
  lo: {track: 'ຕິດຕາມອໍເດີ', cart: 'ກະຕ່າ', tag: 'ແຟຊັ່ນແມ່ຍິງ ເລືອກສີ ເລືອກໄຊສ໌ ສັ່ງໄດ້ເລີຍ', shopNow: 'ເລືອກສິນຄ້າ', all: 'ທັງໝົດ', heels: 'ສົ້ນສູງ', sandals: 'ຮັດສົ້ນ', flats: 'ຄັດຊູ', sneakers: 'ຜ້າໃບ', boots: 'ບູດ', wedges: 'ສົ້ນເຕົາລີດ', dress: 'ເດຣສ', tops: 'ເສື້ອ', bottoms: 'ໂສ້ງ/ກະໂປງ', bags: 'ກະເປົາ', accessories: 'ເຄື່ອງປະດັບ', beauty: 'ຄວາມງາມ', other: 'ອື່ນໆ', title: 'ສິນຄ້າຂອງພວກເຮົາ', search: 'ຄົ້ນຫາຊື່ ຫຼື ລະຫັດ', none: 'ຍັງບໍ່ມີສິນຄ້າໃນໝວດນີ້', sold: 'ໝົດ', sale: 'ຫຼຸດລາຄາ', color: 'ສີ', size: 'ໄຊສ໌', pick: 'ເລືອກໄຊສ໌ກ່ອນ', left: 'ເຫຼືອ {n} ອັນ', add: 'ໃສ່ກະຕ່າ', added: 'ໃສ່ກະຕ່າແລ້ວ', empty: 'ກະຕ່າຍັງຫວ່າງ', name: 'ຊື່ຜູ້ຮັບ', phone: 'ເບີໂທ (WhatsApp)', addr: 'ທີ່ຢູ່ຈັດສົ່ງ ຫຼື ສາຂາຂົນສົ່ງ', note: 'ໝາຍເຫດ', pay: 'ວິທີຈ່າຍເງິນ', transfer: 'ໂອນເງິນ', cod: 'ເກັບເງິນປາຍທາງ', cash: 'ເງິນສົດ', sub: 'ຄ່າສິນຄ້າ', ship: 'ຄ່າສົ່ງ', free: 'ສົ່ງຟຣີ', total: 'ລວມທັງໝົດ', order: 'ຢືນຢັນສັ່ງຊື້', done: 'ສັ່ງຊື້ສຳເລັດ', yourNo: 'ເລກອໍເດີຂອງທ່ານແມ່ນ', keep: 'ເກັບເລກນີ້ໄວ້ຕິດຕາມສະຖານະ', bank: 'ໂອນເງິນເຂົ້າບັນຊີ ແລ້ວສົ່ງສະລິບພ້ອມເລກອໍເດີໃຫ້ຮ້ານ', call: 'ຮ້ານຈະຕິດຕໍ່ກັບເພື່ອຢືນຢັນອໍເດີ', orderNo: 'ເລກອໍເດີ', check: 'ກວດສອບ', notFound: 'ບໍ່ພົບອໍເດີ ກວດເລກ ແລະ ເບີໂທອີກຄັ້ງ', st_new: 'ຮັບອໍເດີ', st_confirmed: 'ຢືນຢັນແລ້ວ', st_packed: 'ແພັກແລ້ວ', st_shipping: 'ກຳລັງສົ່ງ', st_delivered: 'ໄດ້ຮັບແລ້ວ', st_cancelled: 'ອໍເດີຖືກຍົກເລີກ', contact: 'ຕິດຕໍ່ຮ້ານ', where: 'ທີ່ຕັ້ງຮ້ານ', delivery: 'ການຈັດສົ່ງ', freeOver: 'ຊື້ຄົບ {n} ສົ່ງຟຣີ', staff: 'ສຳລັບທີມງານ', copy: 'ຄັດລອກເລກອໍເດີ', copied: 'ຄັດລອກແລ້ວ', fail: 'ເຮັດລາຍການບໍ່ສຳເລັດ ກະລຸນາກວດຂໍ້ມູນແລ້ວລອງໃໝ່', out: 'ສິນຄ້າເຫຼືອບໍ່ພໍ: ', many: 'ສັ່ງໄດ້ຄັ້ງລະບໍ່ເກີນ 20 ອັນ ກະລຸນາຕິດຕໍ່ຮ້ານ'},
  en: {track: 'Track order', cart: 'Cart', tag: "Women's fashion. Pick your colour and size, then order.", shopNow: 'Shop now', all: 'All', heels: 'Heels', sandals: 'Sandals', flats: 'Flats', sneakers: 'Sneakers', boots: 'Boots', wedges: 'Wedges', dress: 'Dresses', tops: 'Tops', bottoms: 'Bottoms', bags: 'Bags', accessories: 'Accessories', beauty: 'Beauty', other: 'Other', title: 'Our products', search: 'Search name or code', none: 'Nothing in this category yet', sold: 'Sold out', sale: 'Sale', color: 'Colour', size: 'Size', pick: 'Choose a size', left: '{n} left', add: 'Add to cart', added: 'Added to cart', empty: 'Your cart is empty', name: 'Recipient name', phone: 'Phone (WhatsApp)', addr: 'Delivery address or courier branch', note: 'Note', pay: 'Payment', transfer: 'Bank transfer', cod: 'Cash on delivery', cash: 'Cash', sub: 'Items', ship: 'Delivery', free: 'Free', total: 'Total', order: 'Place order', done: 'Order placed', yourNo: 'Your order number is', keep: 'Keep it to track your order', bank: 'Transfer to this account, then send the slip and order number to the shop', call: 'The shop will contact you to confirm', orderNo: 'Order number', check: 'Check', notFound: 'Order not found. Check the number and phone.', st_new: 'Received', st_confirmed: 'Confirmed', st_packed: 'Packed', st_shipping: 'On the way', st_delivered: 'Delivered', st_cancelled: 'Order cancelled', contact: 'Contact', where: 'Visit us', delivery: 'Delivery', freeOver: 'Free delivery from {n}', staff: 'Staff', copy: 'Copy order number', copied: 'Copied', fail: 'Something went wrong. Check the details and try again.', out: 'Not enough stock: ', many: 'Up to 20 items per order. Please contact the shop.'}
};
let lang = mem.get('lbl-lang', 'th'), cur = mem.get('lbl-cur', 'LAK'), cart = mem.get('lbl-cart', []), cat = 'all', query = '', SET, PRODS = [];
const t = (k, n) => (L[lang]?.[k] ?? L.th[k] ?? k).replace('{n}', n);
const shopErr = e => { const m = String(e?.message); return m.includes('out_of_stock') ? t('out') + (m.split('out_of_stock:')[1] || '') : m.includes('too_many') ? t('many') : t('fail') };
const pname = p => lang === 'lo' && p.name_lo ? p.name_lo : p.name;
const live = p => p.variants.filter(v => v.active);
const find = vid => { for (const p of PRODS) { const v = live(p).find(v => v.id === vid); if (v) return [v, p] } return null };
const show = lak => money(lak, SET, cur);
const saveCart = () => { mem.set('lbl-cart', cart); const n = cart.reduce((a, i) => a + i.qty, 0); $$('.cartN').forEach(b => b.textContent = n || '') };

async function loadShop() {
  [SET, PRODS] = await Promise.all([api.settings(), api.products()]);
  PRODS = PRODS.filter(p => p.active);
  cart = cart.filter(i => find(i.variant_id)).map(i => ({...i, qty: Math.min(i.qty, find(i.variant_id)[0].stock)})).filter(i => i.qty > 0);
}
const M = {
  th: {new: 'ใหม่', rec: 'แนะนำ', low: 'ราคาต่ำไปสูง', high: 'ราคาสูงไปต่ำ', off: 'ส่วนลดมากสุด', sizes: 'ทุกไซซ์', colors: 'ทุกสี', fav: 'ที่ถูกใจ', home: 'หน้าแรก', noFav: 'ยังไม่มีรุ่นที่กดหัวใจ', clear: 'ล้างตัวกรอง', look: 'คอลเลกชันจากเพจ', ask: 'สอบถามราคา', askPage: 'สอบถามราคาที่โพสต์ในเพจ', hero: 'แฟชั่นผู้หญิง<br>ครบจบในร้านเดียว', deals: 'ดีลลดราคา', latest: 'มาใหม่', soon: 'ร้านกำลังเตรียมสินค้า แวะมาใหม่เร็ว ๆ นี้', upTo: 'ลดสูงสุด {n}%', items: '{n} รุ่น'},
  lo: {new: 'ໃໝ່', rec: 'ແນະນຳ', low: 'ລາຄາຕ່ຳຫາສູງ', high: 'ລາຄາສູງຫາຕ່ຳ', off: 'ສ່ວນຫຼຸດຫຼາຍສຸດ', sizes: 'ທຸກໄຊສ໌', colors: 'ທຸກສີ', fav: 'ທີ່ມັກ', home: 'ໜ້າຫຼັກ', noFav: 'ຍັງບໍ່ມີລຸ້ນທີ່ກົດຫົວໃຈ', clear: 'ລ້າງຕົວກອງ', look: 'ຄໍເລັກຊັນຈາກເພຈ', ask: 'ສອບຖາມລາຄາ', askPage: 'ສອບຖາມລາຄາທີ່ໂພສໃນເພຈ', hero: 'ແຟຊັ່ນແມ່ຍິງ<br>ຄົບໃນຮ້ານດຽວ', deals: 'ດີລຫຼຸດລາຄາ', latest: 'ມາໃໝ່', soon: 'ຮ້ານກຳລັງກຽມສິນຄ້າ ກັບມາເບິ່ງໃໝ່ໄວໆນີ້', upTo: 'ຫຼຸດສູງສຸດ {n}%', items: '{n} ລຸ້ນ'},
  en: {new: 'New', rec: 'Recommended', low: 'Price: low to high', high: 'Price: high to low', off: 'Biggest discount', sizes: 'All sizes', colors: 'All colours', fav: 'Saved', home: 'Home', noFav: 'Nothing saved yet', clear: 'Clear filters', look: 'From our page', ask: 'Ask price', askPage: 'Ask the price on our post', hero: 'Women’s fashion<br>all in one shop', deals: 'Deals', latest: 'New in', soon: 'We are preparing our products. Check back soon.', upTo: 'Up to {n}% off', items: '{n} styles'}
};
const tm = (k, n) => (M[lang] || M.th)[k].replace('{n}', n);
let favs = mem.get('lbl-fav', []), favOnly = false, sortBy = 'rec', fsize = '', fcolor = '';
const offPct = p => p.old_price_lak ? Math.round((1 - p.price_lak / p.old_price_lak) * 100) : 0;
const isNew = p => p.created_at && Date.now() - new Date(p.created_at) < 14 * 864e5;
const ICON = {
  heart: 'M12 20C5 15 3 12 3 8.5A4.5 4.5 0 0 1 12 6a4.5 4.5 0 0 1 9 2.5C21 12 19 15 12 20Z', bag: 'M5 8h14l-1 12H6L5 8Zm4 2V6a3 3 0 0 1 6 0v4', box: 'M3 7l9-4 9 4v10l-9 4-9-4V7Zm0 0l9 4 9-4m-9 4v10', home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4v-9Z', search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14Zm5 12l4 4'
};
const TINT = {heels: '#e0145c', sandals: '#c9962f', flats: '#b9826a', sneakers: '#f0508a', boots: '#80523a', wedges: '#c3172c', dress: '#e0145c', tops: '#b80d49', bottoms: '#3b4a66', bags: '#a8242f', accessories: '#c9962f', beauty: '#f0508a', other: '#6d625c'};
const LINE = {
  heels: 'M4 27c8-2 13-6 17-14 2-4 6-5 7-2v10c-4 2-7 7-13 8L4 30zM28 20l-1 11h-2l-1-8',
  sandals: 'M4 28c9 0 13-4 18-10 2-2 5-2 6 0-3 7-9 12-18 12H5zM23 18c-4-8 4-11 5-3M9 28c1-6 7-6 8-1M28 18v12h-2l-2-7',
  flats: 'M3 25c3-4 8-5 11-5 4 5 9 4 13-1 3-1 5 2 4 7v2H5c-2 0-3-1-2-3zM12 20c-3-3-4 2 0 0 0 4 4 3 0 0 4 0 3-4 0 0',
  sneakers: 'M3 24c2-4 7-4 10-8l3-4c3 3 6 3 9 0 4 1 5 7 6 12zM3 24v4h28v-4M14 16l3 3M17 13l3 3',
  boots: 'M12 4h13c0 9 3 13 2 20h-3l-4 4H5c-2-4 4-6 8-8 1-4-1-10-1-16zM24 24l1 5h3l-1-5',
  wedges: 'M4 23c6-3 9-3 11-6 4 2 8-3 11-8 3-1 5 1 4 6-6 2-10 7-16 8zM4 23v6h26V15M10 26h18',
  dress: 'M13 3l1 5h6l1-5 4 2-3 9-2 2 8 15H6l8-15-2-2-3-9z',
  tops: 'M12 5c1 5 9 5 10 0l8 4-3 8-4-1v14H11V16l-4 1-3-8z',
  bottoms: 'M10 4h14l3 27h-7l-3-18-3 18H7zM10 8h14',
  bags: 'M7 13h20l3 18H4zM12 17v-6c0-9 10-9 10 0v6',
  accessories: 'M17 11a10 10 0 1 0 .1 0M13 6l4-4 4 4-4 5z',
  beauty: 'M9 15h7v16H9zM10 15V9h5v6M11 9V6l4-3v6M21 20h6v11h-6zM22 20v-5h4v5',
  other: 'M6 14h22v17H6zM4 9h26v5H4zM17 9v22M17 9c-9-9-11 1 0 0 11 1 9-9 0 0'
};
const lineIcon = c => `<svg class="li-ic" viewBox="0 0 34 34" aria-hidden="true"><path d="${LINE[c] || LINE.other}"/></svg>`;
const catPic = c => { const p = PRODS.find(p => p.category === c && imgUrl(p.image_url)); if (p) return picture(p); const x = LOOK.find(x => x.cat === c); return x ? `<img src="${x.img}?v=8" alt="">` : lineIcon(c) };
const lookMini = i => `<button data-look="${i}"><span><img src="${LOOK[i].img}?v=8" alt=""></span><b>${tm('ask')}</b></button>`;
function lookDlg(x) {
  const wa = cleanPhone(SET.whatsapp).replace('+', '');
  dialog(`${head(t(x.cat))}<img class="lookbig" src="${x.img}?v=8" alt="">${x.size ? `<p>${t('size')} <b>${esc(x.size)}</b></p>` : ''}<a class="go" href="${esc(x.url)}" target="_blank" rel="noopener">${tm('askPage')}</a>${wa ? `<a class="go alt" href="https://wa.me/${esc(wa)}" target="_blank" rel="noopener">WhatsApp</a>` : ''}`, true);
}
const icon = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[n]}"/></svg>`;

function renderShop() {
  document.body.className = 'shop'; document.documentElement.lang = lang;
  const s = SET, wa = cleanPhone(s.whatsapp).replace('+', ''), maxOff = Math.max(0, ...PRODS.map(offPct));
  const sizes = uniq(PRODS.flatMap(p => live(p).map(v => v.size))).sort(sizeSort), colors = uniq(PRODS.flatMap(p => live(p).map(v => v.color)));
  const deals = [maxOff ? tm('upTo', maxOff) : '', +s.free_ship_lak ? t('freeOver', show(s.free_ship_lak)) : ''].filter(Boolean);
  const sel = (id, label, list, val) => `<select id="${id}" aria-label="${label}">${list.map(([v, n]) => `<option value="${esc(v)}"${v === val ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select>`;
  const onSale = PRODS.filter(offPct).sort((a, b) => offPct(b) - offPct(a)), latest = [...PRODS].sort((a, b) => b.id - a.id);
  const picks = uniq([...onSale, ...latest]).slice(0, 3);
  const mini = p => `<button data-prod="${p.id}"><span>${picture(p)}</span><b>${show(p.price_lak)}</b></button>`;
  const box = (title, list) => list.length ? `<div class="box2"><h2>${title}</h2><div>${list.slice(0, 4).map(mini).join('')}</div></div>` : '';
  $('#app').innerHTML = `${api.demo ? `<div class="demo"><div class="w">โหมดทดลอง: สินค้าและออเดอร์เป็นข้อมูลตัวอย่าง เก็บไว้ในเครื่องนี้เท่านั้น ยังไม่มีการสั่งซื้อจริง</div></div>` : ''}
  <header class="top"><div class="w">
    <button class="name" data-act="home"><img src="img/logo.png?v=8" alt="LERD BOR LA Review"></button>
    <label class="find"><input id="q" type="search" placeholder="${t('search')}" aria-label="${t('search')}" value="${esc(query)}"><span>${icon('search')}</span></label>
    ${sel('lang', 'ภาษา', [['th', 'ไทย'], ['lo', 'ລາວ'], ['en', 'EN']], lang)}
    ${sel('cur', 'สกุลเงิน', [['LAK', '₭ LAK'], ['THB', '฿ THB'], ['USD', '$ USD']], cur)}
    <button class="ib desk" data-act="favs" aria-label="${tm('fav')}">${icon('heart')}</button>
    <button class="ib desk" data-act="track" aria-label="${t('track')}" title="${t('track')}">${icon('box')}</button>
    <button class="ib desk" data-act="cart" aria-label="${t('cart')}">${icon('bag')}<b class="cartN"></b></button>
  </div><nav class="catnav"><div class="w">${['all', ...CATS].map(c => `<button data-cat="${c}" class="${c === cat ? 'on' : ''}">${t(c)}</button>`).join('')}</div></nav></header>
  <section class="w"><div class="hero2${picks.length || LOOK.length ? ' has' : ''}"><div class="say"><p>${esc(+s.free_ship_lak ? t('freeOver', show(s.free_ship_lak)) : 'LERD BOR LA Review')}</p><h1>${maxOff ? tm('upTo', maxOff) : tm('hero')}</h1><button data-act="shop">${t('shopNow')}</button></div>
    ${picks.length || LOOK.length ? `<div class="picks">${picks.length ? picks.map(mini).join('') : [0, 1, 2].map(lookMini).join('')}</div>` : `<img class="gold" src="img/heel.png?v=8" alt="">`}</div></section>
  <nav class="w circles">${CATS.filter(c => c !== 'other').map(c => `<button data-cat="${c}"><span>${catPic(c)}</span>${t(c)}</button>`).join('')}</nav>
  ${PRODS.length ? `<section class="w boxes">${box(tm('deals'), onSale)}${box(tm('latest'), latest)}</section>` : ''}
  <section class="filters" id="list"${PRODS.length ? '' : ' hidden'}><div class="w"><div class="fsel">${sel('sortBy', tm('rec'), ['rec', 'new', 'low', 'high', 'off'].map(k => [k, tm(k)]), sortBy)}${sel('fsize', t('size'), [['', tm('sizes')], ...sizes.map(x => [x, t('size') + ' ' + x])], fsize)}${sel('fcolor', t('color'), [['', tm('colors')], ...colors.map(x => [x, x])], fcolor)}<span class="count" id="count"></span></div></div></section>
  <main class="w grid" id="grid"></main>
  <section class="w" id="look"></section>
  <footer class="info"><div class="w g2">
    ${s.phone || wa || /^https:\/\//.test(s.facebook) ? `<div><h2>${t('contact')}</h2><p>${esc(s.phone)}</p>${wa ? `<p><a href="https://wa.me/${esc(wa)}" target="_blank" rel="noopener">WhatsApp</a></p>` : ''}${/^https:\/\//.test(s.facebook) ? `<p><a href="${esc(s.facebook)}" target="_blank" rel="noopener">Facebook</a></p>` : ''}</div>` : ''}
    ${s.address ? `<div><h2>${t('where')}</h2><p style="white-space:pre-line">${esc(s.address)}</p></div>` : ''}
    <div><h2>${t('delivery')}</h2><p>${t('ship')} ${show(s.shipping_lak)}</p>${+s.free_ship_lak ? `<p>${t('freeOver', show(s.free_ship_lak))}</p>` : ''}</div>
  </div></footer>
  <nav class="dock"><button data-act="top">${icon('home')}${tm('home')}</button><button data-act="favs">${icon('heart')}${tm('fav')}</button><button data-act="track">${icon('box')}${t('track')}</button><button data-act="cart">${icon('bag')}${t('cart')}<b class="cartN"></b></button></nav>`;
  drawGrid(); saveCart();
}
function drawGrid() {
  const q = query.trim().toLowerCase();
  const list = PRODS.filter(p => (cat === 'all' || p.category === cat) && (!favOnly || favs.includes(p.id)) && (!q || [p.name, p.name_lo, p.code].join(' ').toLowerCase().includes(q))
    && (!fsize && !fcolor || live(p).some(v => (!fsize || v.size === fsize) && (!fcolor || v.color === fcolor) && v.stock > 0)));
  const by = {new: (a, b) => b.id - a.id, low: (a, b) => a.price_lak - b.price_lak, high: (a, b) => b.price_lak - a.price_lak, off: (a, b) => offPct(b) - offPct(a)}[sortBy];
  if (by) list.sort(by);
  $$('[data-act=favs]').forEach(b => b.classList.toggle('act', favOnly));
  if ($('#count')) $('#count').textContent = tm('items', list.length);
  const filtered = favOnly || q || fsize || fcolor || cat !== 'all';
  $('#grid').innerHTML = list.map(p => {
    const vs = live(p), out = !vs.some(v => v.stock > 0), dots = uniq(vs.map(v => hex(v.hex))), off = offPct(p), fav = favs.includes(p.id);
    return `<article class="card"><div class="pic"><button class="open" data-prod="${p.id}" aria-label="${esc(pname(p))}">${picture(p, fcolor && vs.find(v => v.color === fcolor)?.hex)}</button>${out ? `<em class="sold">${t('sold')}</em>` : off ? `<em>-${off}%</em>` : isNew(p) ? `<em class="nw">${tm('new')}</em>` : ''}<button class="heart${fav ? ' on' : ''}" data-fav="${p.id}" aria-pressed="${fav}" aria-label="${tm('fav')}">${icon('heart')}</button></div>
      <p class="nm">${esc(pname(p))}</p><div class="dots">${dots.map(c => `<i style="background:${c}"></i>`).join('')}</div>
      <div class="buy"><span class="price${off ? ' cut' : ''}">${show(p.price_lak)}${off ? `<s>${show(p.old_price_lak)}</s>` : ''}</span><button class="qa" data-prod="${p.id}" aria-label="${t('add')}"${out ? ' disabled' : ''}>${icon('bag')}</button></div></article>`;
  }).join('') || (!favOnly && !q && LOOK.some(x => cat === 'all' || x.cat === cat) ? '' : `<div class="empty"><p>${favOnly ? tm('noFav') : PRODS.length ? t('none') : tm('soon')}</p>${filtered ? `<button data-act="clear">${tm('clear')}</button>` : ''}</div>`);
  const looks = favOnly || q || fsize || fcolor ? [] : LOOK.map((x, i) => [x, i]).filter(([x]) => cat === 'all' || x.cat === cat);
  $('#look').innerHTML = looks.length ? `<h2>${tm('look')}</h2><div class="looks">${looks.map(([x, i]) => `<button data-look="${i}"><span><img src="${x.img}?v=8" alt="${esc(t(x.cat))}" loading="lazy"></span><small>${x.size ? `${t('size')} ${esc(x.size)}` : '&nbsp;'}</small><b>${tm('ask')}</b></button>`).join('')}</div>` : '';
}
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const {fav, act, look} = b.dataset;
  if (look) lookDlg(LOOK[+look]);
  else if (fav) { const id = +fav, on = !favs.includes(id); favs = on ? [...favs, id] : favs.filter(x => x !== id); mem.set('lbl-fav', favs); if (favOnly) drawGrid(); else { b.classList.toggle('on', on); b.setAttribute('aria-pressed', on) } }
  else if (act === 'favs') { favOnly = !favOnly; drawGrid(); $(PRODS.length ? '#list' : '#look').scrollIntoView({behavior: 'smooth'}) }
  else if (act === 'top') { favOnly = false; drawGrid(); scrollTo({top: 0, behavior: 'smooth'}) }
  else if (act === 'clear') { favOnly = false; query = fsize = fcolor = ''; cat = 'all'; renderShop() }
  else if (b.closest('.circles, .catnav, .hero2') && b.dataset.cat) $(PRODS.length ? '#list' : '#look').scrollIntoView({behavior: 'smooth'});
});
document.addEventListener('change', e => {
  const {id, value} = e.target;
  if (id === 'sortBy') sortBy = value; else if (id === 'fsize') fsize = value; else if (id === 'fcolor') fcolor = value; else return;
  drawGrid();
});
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
