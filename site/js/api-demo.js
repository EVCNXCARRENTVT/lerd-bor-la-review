// โหมดทดลอง: ข้อมูลอยู่ในเครื่องของผู้เปิดเท่านั้น กติกาเดียวกับ db/schema.sql
function demoApi() {
  const KEY = 'lbl-demo-1', fail = m => { throw new Error(m) }, now = () => new Date().toISOString();
  let S = mem.get(KEY, null);
  const save = () => mem.set(KEY, S), id = () => ++S.seq, role = () => S.role, need = (...r) => r.includes(role()) || fail('forbidden');
  const V = i => { for (const p of S.products) { const v = p.variants.find(v => v.id === i); if (v) return [v, p] } return [] };
  const NAMES = {owner: 'เจ้าของ', sales: 'แอดมินขาย', stock: 'พนักงานสต็อก', accountant: 'บัญชี', driver: 'พนักงานส่ง'};
  const move = (vid, kind, qty, note, by, at) => {
    const [v, p] = V(vid); if (v.stock + qty < 0) fail(`out_of_stock:${p.name} ${v.color} ${v.size}`);
    v.stock += qty; S.moves.unshift({id: id(), variant_id: vid, kind, qty, balance: v.stock, note: note || '', by_name: by ?? NAMES[role()], created_at: at || now()});
  };
  const log = (o, by, at) => (o.history ||= []).push({s: o.status, p: o.pay_status, by: by || NAMES[role()], at: at || now(), ...(o.driver_id ? {driver: NAMES.driver} : {})});
  function make(p, channel, status, disc, ship, by) {
    if (!p.items?.length) fail('empty_cart');
    const items = p.items.map(i => { const [v, pr] = V(i.variant_id); if (!v || !v.active || !pr.active || !(pr.price_lak > 0) || !(i.qty > 0)) fail('item_unavailable'); if (v.stock < i.qty) fail(`out_of_stock:${pr.name} ${v.color} ${v.size}`); return {id: id(), variant_id: v.id, name: pr.name, color: v.color, size: v.size, qty: i.qty, price_lak: pr.price_lak, cost: S.costs[v.id] || 0} });
    const sub = items.reduce((a, i) => a + i.qty * i.price_lak, 0); if (disc < 0 || disc > sub || ship < 0) fail('bad_input');
    const no = 'LB' + ++S.no, total = sub - disc + ship, s = S.settings;
    const o = {id: id(), no, channel, status, pay_method: p.pay_method, pay_status: 'unpaid', currency: p.currency, rate: rateOf(s, p.currency), subtotal_lak: sub, discount_lak: disc, shipping_lak: ship, total_lak: total, total_cur: conv(total, s, p.currency), customer_name: p.name || '', phone: cleanPhone(p.phone), address: p.address || '', note: p.note || '', courier: '', tracking: '', driver_id: null, created_at: now(), paid_at: null, delivered_at: null, items};
    items.forEach(i => move(i.variant_id, 'sale', -i.qty, no, by)); log(o, by || (channel === 'web' ? 'ลูกค้า' : null)); S.orders.unshift(o); return o;
  }
  const contact = p => (p.name || '').trim().length >= 2 && cleanPhone(p.phone).length >= 8 && (p.address || '').trim().length >= 5;
  const clone = x => JSON.parse(JSON.stringify(x));
  // บัญชีลูกค้าในโหมดทดลองเก็บรหัสแบบธรรมดาในเครื่องตัวเองเท่านั้น
  const who = t => (S.customers || []).find(c => t && c.token === t), enter = c => ({token: c.token = 'd' + Math.random().toString(36).slice(2)});

  function seed() {
    S = {seq: 0, no: 1000, role: 'owner', products: [], orders: [], moves: [], expenses: [], costs: {},
      settings: {thb_lak: 650, usd_lak: 21500, shipping_lak: 30000, free_ship_lak: 1000000, low_stock: 3, phone: '020 5555 0123', whatsapp: '856205555 0123', facebook: '', address: 'นครหลวงเวียงจันทน์', bank_info: 'บัญชีตัวอย่าง (ยังโอนไม่ได้)\nLAK 000-00-00-00000000-001\nTHB 000-00-00-00000000-002\nUSD 000-00-00-00000000-003'},
      staff: Object.entries(NAMES).map(([r, n]) => ({user_id: 'u-' + r, email: r + '@example.com', name: n, role: r})).concat({user_id: 'u-new', email: 'new@example.com', name: 'พนักงานใหม่', role: 'pending'})};
    const C = {ดำ: '#1d1a1c', ชมพู: '#f0508a', นู้ด: '#dcae92', ขาว: '#f7f3ee', แดง: '#c3172c', ทอง: '#d4a548', น้ำตาล: '#80523a'};
    [['HL01', 'ส้นสูงหัวแหลม มาลี', 'ສົ້ນສູງຫົວແຫຼມ ມາລີ', 'heels', 420000, 520000, 215000, 'ชมพู ดำ นู้ด'], ['SD01', 'รัดส้นสายเดี่ยว ดาว', 'ເກີບຮັດສົ້ນ ດາວ', 'sandals', 360000, null, 170000, 'ทอง ดำ แดง'], ['FL01', 'คัทชูติดโบว์ จำปา', 'ເກີບຄັດຊູຕິດໂບ ຈຳປາ', 'flats', 260000, null, 120000, 'นู้ด ดำ ชมพู'], ['SN01', 'ผ้าใบใส่สบาย ลาวี', 'ເກີບຜ້າໃບ ລາວີ', 'sneakers', 450000, null, 240000, 'ชมพู ดำ ทอง'], ['BT01', 'บูทสั้นซิปข้าง นีน่า', 'ເກີບບູດສັ້ນ ນີນ່າ', 'boots', 590000, 690000, 320000, 'น้ำตาล ดำ'], ['WG01', 'ส้นเตารีดสาน พลอย', 'ສົ້ນເຕົາລີດສານ ພອຍ', 'wedges', 380000, null, 185000, 'แดง นู้ด ดำ'], ['HL02', 'ส้นสูงออกงาน แก้ว', 'ສົ້ນສູງອອກງານ ແກ້ວ', 'heels', 490000, null, 260000, 'ทอง แดง'], ['FL02', 'คัทชูทำงาน พิมพ์', 'ເກີບຄັດຊູເຮັດວຽກ ພິມ', 'flats', 290000, null, 135000, 'ดำ น้ำตาล']]
      .forEach(([code, name, name_lo, category, price_lak, old_price_lak, cost, cs], n) => {
        const p = {id: id(), code, name, name_lo, category, price_lak, old_price_lak, description: 'สินค้าตัวอย่าง', image_url: '', active: true, variants: []}; S.products.push(p);
        cs.split(' ').forEach((color, i) => ['36', '37', '38', '39', '40'].forEach((size, j) => { const v = {id: id(), product_id: p.id, color, hex: C[color], size, stock: 0, active: true}; p.variants.push(v); S.costs[v.id] = cost; const q = (n * 7 + i * 5 + j * 3) % 9; if (q) move(v.id, 'receive', q + 2, 'ของล็อตแรก', NAMES.stock, new Date(Date.now() - 16 * 864e5).toISOString()) }));
      });
    const vs = S.products.flatMap(p => p.variants.filter(v => v.stock > 3)), who = ['นางสาว ก. ตัวอย่าง', 'นางสาว ข. ตัวอย่าง', 'นาง ค. ตัวอย่าง'];
    for (let i = 0; i < 22; i++) {
      const v = vs[(i * 11) % vs.length], ago = 14 - Math.floor(i * .66), ch = ['store', 'page', 'web'][i % 3]; if (v.stock < 2) continue;
      const o = make({items: [{variant_id: v.id, qty: i % 5 === 0 ? 2 : 1}], currency: ['LAK', 'THB', 'LAK', 'USD'][i % 4], pay_method: ch === 'store' ? 'cash' : i % 2 ? 'cod' : 'transfer', name: ch === 'store' ? '' : who[i % 3], phone: ch === 'store' ? '' : '0205555010' + i % 10, address: ch === 'store' ? '' : 'บ้านโพนทัน เมืองไชเสดถา เวียงจันทน์'}, ch, 'delivered', 0, ch === 'store' ? 0 : 30000, NAMES.sales);
      o.created_at = new Date(Date.now() - ago * 864e5 - 36e5).toISOString(); S.moves[0].created_at = o.created_at;
      if (i < 16 || ch === 'store') { o.pay_status = 'paid'; o.paid_at = o.delivered_at = o.created_at }
      else { o.status = ['new', 'confirmed', 'packed', 'shipping'][i % 4]; if (o.status === 'shipping') { o.driver_id = 'u-driver'; o.courier = 'คนส่งของร้าน' } }
    }
    [['ค่าโฆษณา', 1500, 'THB', 9], ['ค่าส่ง', 350000, 'LAK', 5], ['ถุงและกล่อง', 25, 'USD', 3]].forEach(([category, amount, currency, d]) => S.expenses.push({id: id(), spent_on: today(-d), category, note: 'ตัวอย่าง', amount, currency, amount_lak: amount * rateOf(S.settings, currency), by_name: NAMES.accountant}));
    save();
  }
  if (!S) seed();
  const A = {
    demo: true, setRole(r) { S.role = r; save() }, reset() { seed() },
    settings: () => clone(S.settings), products: () => clone(S.products), bestSellers: () => { const n = {}; S.orders.filter(o => !['new', 'cancelled'].includes(o.status)).forEach(o => o.items.forEach(i => { const p = V(i.variant_id)[1]?.id; if (p) n[p] = (n[p] || 0) + i.qty })); return Object.keys(n).sort((a, b) => n[b] - n[a]).slice(0, 8).map(Number) }, costs: () => clone(S.costs),
    setPriceThb(pid, price, old, cost, lak, oldLak) {
      need('owner', 'sales'); const p = S.products.find(x => x.id === pid);
      if (price == null) { if (p.price_thb) Object.assign(p, {price_thb: null, old_price_thb: null, price_lak: lak, old_price_lak: oldLak > lak ? oldLak : null}); return }
      const r = +S.settings.thb_lak; Object.assign(p, {price_thb: price, old_price_thb: old > price ? old : null, price_lak: Math.round(price * r), old_price_lak: old > price ? Math.round(old * r) : null});
      if (cost > 0 && role() === 'owner') p.variants.forEach(v => S.costs[v.id] = Math.round(cost * r));
    },
    removeSizes(pid, color, sizes) {
      need('owner', 'sales', 'stock'); const p = S.products.find(x => x.id === pid); if (!p || !sizes.length) fail('bad_input');
      p.variants.filter(v => v.active && (!color || v.color === color) && sizes.includes(v.size)).forEach(v => { if (v.stock) move(v.id, 'adjust', -v.stock, 'ลบไซซ์ออกจากรุ่น'); v.active = false });
    },
    addSizes(pid, color, sizes, qty) {
      need('owner', 'sales', 'stock'); const p = S.products.find(x => x.id === pid); if (!p || !color.trim() || !sizes.length || !(qty >= 0)) fail('bad_input');
      const costs = p.variants.map(v => S.costs[v.id]).filter(Boolean), c = costs.length ? Math.round(costs.reduce((a, b) => a + b, 0) / costs.length) : 0;
      uniq(sizes).forEach(size => { let v = p.variants.find(v => v.color === color && v.size === size);
        if (!v) { v = {id: id(), product_id: pid, color, hex: p.variants.find(x => x.color === color)?.hex || '#cccccc', size, stock: 0, active: true}; p.variants.push(v); S.costs[v.id] = c }
        v.active = true; if (qty) move(v.id, 'receive', qty, 'เพิ่มจากหน้าสต็อก') });
    },
    requestCod(oid) { need('owner', 'accountant'); const o = S.orders.find(o => o.id === oid); if (!o || o.pay_status !== 'collected' || o.cod_requested_at) fail('bad_status'); o.cod_requested_at = now() },
    voucherTypes() { need('owner', 'sales'); return clone(S.vtypes || []) },
    addVoucherType(title, amount, days) { need('owner', 'sales'); if (!title.trim() || !(amount >= 0) || !(days >= 1)) fail('bad_input'); (S.vtypes ||= []).push({id: id(), title: title.trim(), amount_lak: amount, days}) },
    removeVoucherType(i) { need('owner', 'sales'); S.vtypes = (S.vtypes || []).filter(v => v.id !== i) },
    allExpenses: (a, b) => clone(S.expenses.filter(e => e.spent_on >= a && e.spent_on <= b)),
    getNotify() { need('owner'); return {channel: 'whatsapp', has_token: false, line_user: '', hour: 21, enabled: false, ...S.notify} },
    setNotify(channel, token, user, hour, enabled) { need('owner'); S.notify = {channel, has_token: !!token || (S.notify?.channel === channel && S.notify.has_token), line_user: user, hour, enabled} },
    testNotify() { need('owner'); if (!S.notify?.has_token || !S.notify.line_user) fail('notify_not_set') },
    customers() {
      need('owner', 'sales'); const m = new Map((S.customers || []).map(c => [c.phone, {id: c.id, name: c.name, phone: c.phone, address: c.address}]));
      S.orders.filter(o => o.status !== 'cancelled' && o.phone.length >= 8).forEach(o => { const c = m.get(o.phone) || {id: null, name: o.customer_name, phone: o.phone, address: o.address}; m.set(o.phone, c);
        c.orders = (c.orders || 0) + 1; c.pieces = (c.pieces || 0) + o.items.reduce((a, i) => a + i.qty, 0); c.spent = (c.spent || 0) + (o.pay_status === 'paid' ? o.total_lak : 0); c.last_at = c.last_at > o.created_at ? c.last_at : o.created_at });
      return clone([...m.values()].map(c => ({orders: 0, pieces: 0, spent: 0, ...c, vouchers: (S.vouchers || []).filter(v => v.customer_id === c.id)})).sort((a, b) => b.spent - a.spent || b.orders - a.orders));
    },
    giveVoucher(cid, amount, days, note) { need('owner', 'sales'); if (!(amount >= 0) || (!amount && !note) || !(days >= 1)) fail('bad_input'); const n = id(); (S.vouchers ||= []).unshift({id: n, code: 'GIFT-' + String(n).padStart(6, '0'), customer_id: cid, amount_lak: amount, note, expires: today(days), active: true, used_no: null}) },
    cancelVoucher(vid) { need('owner', 'sales'); const v = S.vouchers.find(v => v.id === vid); if (v && !v.used_no) v.active = false },
    myVouchers(t) { const c = who(t); return clone(c ? (S.vouchers || []).filter(v => v.customer_id === c.id && v.active && !v.used_no && v.expires >= today()) : []) },
    async placeOrderVoucher(p, vid) {
      const c = who(p.token), v = c && (S.vouchers || []).find(x => x.id === vid && x.customer_id === c.id && x.active && !x.used_no && x.expires >= today()); if (!v) fail('bad_voucher');
      const made = await A.placeOrder(p), o = S.orders.find(o => o.no === made.no), d = Math.min(v.amount_lak, o.subtotal_lak);
      o.discount_lak += d; o.total_lak -= d; o.total_cur = conv(o.total_lak, S.settings, o.currency); if (!v.amount_lak) o.note = `${o.note || ''} [ของขวัญ: ${v.note} · ${v.code}]`.trim(); S.vouchers.find(x => x.id === vid).used_no = o.no; return clone(o);
    },
    placeOrder(p) {
      if (!contact(p) || !['transfer', 'cod'].includes(p.pay_method)) fail('bad_input'); if (p.items.reduce((a, i) => a + i.qty, 0) > 20) fail('too_many');
      if (S.orders.filter(o => o.phone === cleanPhone(p.phone) && o.status === 'new' && o.channel === 'web').length >= 5) fail('too_many');
      const sub = p.items.reduce((a, i) => a + i.qty * (V(i.variant_id)[1]?.price_lak || 0), 0), s = S.settings;
      const cod = p.pay_method === 'cod', zone = +p.express || 0, o = make(p, 'web', 'new', 0, zone ? (s.express_lak || [30000, 50000, 100000])[zone - 1] : s.free_ship_lak > 0 && sub >= s.free_ship_lak ? 0 : s.shipping_lak, ''), c = who(p.token);
      o.express = !!zone;
      if (cod) { o.cod_fee_lak = Math.round(o.subtotal_lak * (s.cod_pct ?? 3) / 100); o.total_lak += o.cod_fee_lak; o.total_cur = conv(o.total_lak, s, o.currency) }
      if (c) { o.customer_id = c.id; c.address = o.address }
      if (o.pay_method === 'transfer') { if (p.slip) o.slip_path = p.slip; else if (s.qr_url) fail('slip_required') }
      return clone(o);
    },
    register(name, ph, pin) {
      ph = cleanPhone(ph); if (name.trim().length < 2 || ph.length < 8 || pin.length < 6) fail('bad_input'); S.customers ||= [];
      if (S.customers.some(c => c.phone === ph)) return {error: 'phone_used'};
      const c = {id: id(), name: name.trim(), phone: ph, pin, address: ''}; S.customers.push(c); return enter(c);
    },
    login(ph, pin) { const c = (S.customers || []).find(c => c.phone === cleanPhone(ph) && c.pin === pin); return c ? enter(c) : {error: 'bad_login'} },
    account(t) {
      const c = who(t); if (!c) return null;
      return clone({name: c.name, phone: c.phone, address: c.address, orders: S.orders.filter(o => o.customer_id === c.id).map(o => ({...o, has_slip: !!o.slip_path, items: o.items.map(i => { const pid = V(i.variant_id)[1]?.id; return {...i, product_id: pid, reviewed: (V(i.variant_id)[1]?.reviews || []).some(r => r.order_id === o.id)} })}))});
    },
    saveAccount(t, name, address) { const c = who(t); if (!c) fail('login_again'); Object.assign(c, {name, address}) },
    cancelOrder(t, oid) {
      const c = who(t); if (!c) fail('login_again'); const o = S.orders.find(o => o.id === oid && o.customer_id === c.id); if (!o) fail('not_found');
      if (o.status !== 'new' || o.pay_status !== 'unpaid' || o.slip_path) fail('bad_status');
      o.items.forEach(i => move(i.variant_id, 'cancel', i.qty, o.no)); o.status = 'cancelled';
    },
    logout(t) { const c = who(t); if (c) delete c.token },
    addReview(p) {
      const o = S.orders.find(o => o.no === p.no && o.phone === cleanPhone(p.phone)), pr = S.products.find(x => x.id === p.product_id);
      if (!o || o.status !== 'delivered' || !pr) fail('not_buyer'); (pr.reviews ||= []).unshift({id: id(), order_id: o.id, name: p.name, rating: p.rating, body: p.body, photos: p.photos || [], visible: true, created_at: now()});
    },
    setReview(rid, v) { need('owner', 'sales'); S.products.forEach(p => (p.reviews || []).forEach(r => { if (r.id === rid) r.visible = v })) },
    uploadVideo: f => URL.createObjectURL(f),
    setVideo(pid, url) { need('owner', 'sales'); S.products.find(p => p.id === pid).video_url = url },
    reviewPhotos(pid) { const p = S.products.find(p => p.id === pid); return Object.fromEntries((p?.reviews || []).filter(r => r.photos?.length).map(r => [r.id, r.photos])) },
    setColorImages(pid, map) { need('owner', 'sales'); S.products.find(p => p.id === pid).color_images = map },
    setImages(pid, images) { need('owner', 'sales'); S.products.find(p => p.id === pid).images = images },
    setQr(url) { need('owner'); S.settings.qr_url = url },
    uploadSlip: b => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(b) }), slipUrl: path => path,
    setPin(ph, pin) { need('owner', 'sales'); const c = (S.customers || []).find(c => c.phone === cleanPhone(ph)); if (!c) fail('not_found'); Object.assign(c, {pin, token: ''}) },
    track: (no, ph) => clone(S.orders.find(o => o.no === no.trim().toUpperCase() && o.phone.length >= 8 && o.phone === cleanPhone(ph)) || null),
    me: () => ({user_id: 'u-' + S.role, name: NAMES[S.role], email: '', role: S.role}),
    orders: () => clone(S.orders.filter(o => role() !== 'driver' || o.driver_id === 'u-driver')),
    createSale(p) {
      need('owner', 'sales'); if (p.channel === 'page' && !contact(p)) fail('bad_input');
      const o = make(p, p.channel, p.channel === 'store' ? 'delivered' : 'confirmed', +p.discount_lak || 0, +p.shipping_lak || 0);
      if (p.channel === 'store') { o.pay_status = 'paid'; o.paid_at = o.delivered_at = now() } return clone(o);
    },
    setStatus(oid, st, p = {}) {
      const o = S.orders.find(o => o.id === oid), r = role(), mgr = ['owner', 'sales'].includes(r), pk = mgr || r === 'stock';
      const ok = {confirmed: o.status === 'new' && mgr, packed: o.status === 'confirmed' && pk, shipping: ['packed', 'shipping'].includes(o.status) && pk, delivered: o.status === 'shipping' && (mgr || r === 'driver' && o.driver_id === 'u-driver'), cancelled: ['new', 'confirmed', 'packed', 'shipping'].includes(o.status) && mgr || o.status === 'delivered' && r === 'owner'}[st];
      if (!ok) fail('bad_status'); o.status = st;
      if (st === 'shipping') Object.assign(o, {courier: p.courier || '', tracking: p.tracking || '', driver_id: p.driver_id || null});
      if (st === 'delivered') { o.delivered_at = now(); if (o.pay_method === 'cod' && o.pay_status === 'unpaid') o.pay_status = 'collected' }
      if (st === 'cancelled') { o.items.forEach(i => move(i.variant_id, 'cancel', i.qty, o.no)); if (['paid', 'collected'].includes(o.pay_status)) o.pay_status = 'refunded' }
      if (st === 'cancelled') (S.vouchers || []).forEach(v => { if (v.used_no === o.no) v.used_no = null });
      log(o);
    },
    confirmPay(oid) {
      need('owner', 'sales', 'accountant'); const o = S.orders.find(o => o.id === oid);
      if (o.status === 'cancelled' || !(o.pay_status === 'unpaid' || o.pay_status === 'collected' && role() !== 'sales')) fail('bad_status'); o.pay_status = 'paid'; o.paid_at = now(); log(o);
    },
    deleteProduct(pid) { need('owner'); const i = S.products.findIndex(x => x.id === pid); if (i < 0) fail('not_found'); const p = S.products[i];
      if (p.reviews?.length || S.orders.some(o => o.items.some(it => p.variants.some(v => v.id === it.variant_id)))) { p.active = false; p.deleted = true; p.code += '~' + p.id; p.variants.forEach(v => { v.stock = 0; v.active = false }) }
      else S.products.splice(i, 1) },
    saveProduct(p) {
      need('owner', 'sales'); const code = p.code.trim().toUpperCase(); if (!code || !p.name.trim() || !(p.price_lak >= 0)) fail('bad_input');
      if (S.products.some(x => x.code === code && x.id !== p.id)) fail('duplicate');
      const old = S.products.find(x => x.id === p.id), vs = (old?.variants || []).map(v => ({...v, active: false}));
      (p.renames || []).forEach(r => { if (!vs.some(v => v.color === r.to)) vs.forEach(v => { if (v.color === r.from) v.color = r.to }) });
      const add = [];
      p.variants.forEach(n => { const v = vs.find(v => v.color === n.color && v.size === n.size); if (v) Object.assign(v, {active: true, hex: n.hex}); else { const v = {id: id(), stock: 0, active: true, ...n}; vs.push(v); add.push(v.id) } });
      vs.forEach(v => { if (!v.active && v.stock > 0) { S.moves.unshift({id: id(), variant_id: v.id, kind: 'adjust', qty: -v.stock, balance: 0, note: 'ลบสี/ไซซ์ออกจากรุ่น', by_name: 'demo', created_at: now()}); v.stock = 0 } }); add.forEach(i => S.costs[i] = role() === 'owner' ? +p.cost_lak || 0 : 0);
      const n = {...p, id: old?.id || id(), code, variants: vs, images: old?.images || [], reviews: old?.reviews || []}; delete n.cost_lak; delete n.renames; vs.forEach(v => v.product_id = n.id);
      if (old) S.products[S.products.indexOf(old)] = n; else S.products.unshift(n);
      return n.id;
    },
    receive(vid, q, c, cur, note) {
      need('owner', 'stock', 'accountant'); if (!(q > 0) || c < 0) fail('bad_input'); const [v] = V(vid);
      if (c != null && role() !== 'stock') { const n = c * rateOf(S.settings, cur); S.costs[vid] = Math.round((v.stock * (S.costs[vid] ?? n) + q * n) / (v.stock + q)) } move(vid, 'receive', q, note);
    },
    adjust(vid, n, note) { need('owner', 'stock'); if (!(n >= 0) || !note.trim()) fail('bad_input'); const [v] = V(vid); if (v.stock !== n) move(vid, 'adjust', n - v.stock, note) },
    moves: () => clone(S.moves.slice(0, 100)),
    report(a, b) {
      need('owner', 'accountant'); const day = t => new Date(t).toLocaleDateString('en-CA', {timeZone: TZ}), os = S.orders.filter(o => o.pay_status === 'paid' && o.status !== 'cancelled' && day(o.paid_at) >= a && day(o.paid_at) <= b), ex = S.expenses.filter(e => e.spent_on >= a && e.spent_on <= b);
      const sum = (x, f) => x.reduce((t, y) => t + f(y), 0), cg = o => sum(o.items, i => i.qty * i.cost), grp = (x, k, f) => uniq(x.map(k)).map(g => f(g, x.filter(y => k(y) === g)));
      const its = os.flatMap(o => o.items);
      return {sales: sum(os, o => o.total_lak), orders: os.length, cogs: sum(os, cg), expenses: sum(ex, e => e.amount_lak),
        by_channel: grp(os, o => o.channel, (k, x) => ({k, n: x.length, v: sum(x, o => o.total_lak)})).sort((x, y) => y.v - x.v), by_currency: grp(os, o => o.currency, (k, x) => ({k, n: x.length, v: sum(x, o => o.total_cur)})),
        by_day: grp(os, o => day(o.paid_at), (d, x) => ({d, v: sum(x, o => o.total_lak), p: sum(x, o => o.total_lak - cg(o))})), by_expense: grp(ex, e => e.category, (k, x) => ({k, v: sum(x, e => e.amount_lak)})).sort((x, y) => y.v - x.v),
        top: grp(its, i => i.name, (name, x) => ({name, qty: sum(x, i => i.qty), sales: sum(x, i => i.qty * i.price_lak), profit: sum(x, i => i.qty * (i.price_lak - i.cost))})).sort((x, y) => y.qty - x.qty).slice(0, 10),
        receivable: sum(S.orders.filter(o => ['unpaid', 'collected'].includes(o.pay_status) && o.status !== 'cancelled'), o => o.total_lak), stock_value: sum(S.products.flatMap(p => p.variants), v => v.stock * (S.costs[v.id] || 0))};
    },
    expenses: (a, b) => clone(S.expenses.filter(e => e.spent_on >= a && e.spent_on <= b).sort((x, y) => y.spent_on.localeCompare(x.spent_on))),
    addExpense(p) { need('owner', 'accountant'); if (!(p.amount > 0)) fail('bad_input'); S.expenses.push({...p, id: id(), amount_lak: Math.round(p.amount * rateOf(S.settings, p.currency)), by_name: NAMES[role()]}) },
    delExpense(i) { need('owner', 'accountant'); S.expenses = S.expenses.filter(e => e.id !== i) },
    saveSettings(p) { need('owner', 'accountant'); Object.assign(S.settings, role() === 'owner' ? p : {thb_lak: p.thb_lak, usd_lak: p.usd_lak});
      S.products.filter(x => x.price_thb).forEach(x => { x.price_lak = Math.round(x.price_thb * S.settings.thb_lak); x.old_price_lak = x.old_price_thb ? Math.round(x.old_price_thb * S.settings.thb_lak) : null }) },
    staff: () => clone(S.staff.filter(s => role() === 'owner' || s.role === 'driver')),
    setStaff(u, n, r) { need('owner'); if (u === 'u-owner' && r !== 'owner') fail('own_role'); Object.assign(S.staff.find(s => s.user_id === u), {name: n, role: r}) },
    upload: b => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(b) }), signOut() {}
  };
  // ทำให้เป็น async เหมือนของจริง และถ้าผิดพลาดกลางทางให้ย้อนข้อมูลกลับ
  for (const k in A) if (typeof A[k] === 'function' && !['setRole', 'reset'].includes(k)) { const f = A[k]; A[k] = async (...a) => { const b = clone(S); try { const r = await f(...a); save(); return r } catch (e) { S = b; throw e } } }
  return A;
}
