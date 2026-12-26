// ต่อกับฐานข้อมูลจริง (Supabase)
function liveApi(cfg) {
  const hash = new URLSearchParams(location.hash.slice(1));
  const recovery = hash.get('type') === 'recovery', linkError = hash.get('error_code') || '';
  const sb = supabase.createClient(cfg.url, cfg.key);
  const un = ({data, error}) => { if (error) throw error; return data };
  const rpc = async (n, a) => un(await sb.rpc(n, a));
  // Supabase ส่งกลับครั้งละไม่เกิน 1,000 แถว จึงดึงต่อจนหมด
  const all = async (q, max = 20000) => { let r = []; for (let i = 0; i < max; i += 1000) { const d = un(await q().range(i, i + 999)); r = r.concat(d); if (d.length < 1000) break } return r };
  return {
    demo: false,
    settings: async () => un(await sb.from('settings').select('*').eq('id', 1).single()),
    async products() {
      const [p, v, r] = await Promise.all([all(() => sb.from('products').select('*').order('id', {ascending: false})), all(() => sb.from('variants').select('*').order('id')), all(() => sb.from('reviews').select('id,product_id,name,rating,body,visible,created_at').order('id', {ascending: false}))]);
      const m = new Map(p.map(x => [x.id, {...x, variants: [], reviews: []}])); v.forEach(x => m.get(x.product_id)?.variants.push(x)); r.forEach(x => m.get(x.product_id)?.reviews.push(x)); return [...m.values()];
    },
    bestSellers: () => rpc('best_sellers'),
    setPriceThb: (id, price, old, cost, lak, oldLak) => rpc('set_price_thb', {p_product: id, p_price: price, p_old: old, p_cost: cost, p_price_lak: lak, p_old_lak: oldLak}),
    removeSizes: (id, color, sizes) => rpc('remove_sizes', {p_product: id, p_color: color, p_sizes: sizes}),
    addSizes: (id, color, sizes, qty) => rpc('add_sizes', {p_product: id, p_color: color, p_sizes: sizes, p_qty: qty}),
    voucherTypes: () => rpc('voucher_types'), addVoucherType: (t, a, d) => rpc('add_voucher_type', {p_title: t, p_amount: a, p_days: d}), removeVoucherType: id => rpc('remove_voucher_type', {p_id: id}),
    allExpenses: async (a, b) => { const out = []; for (let i = 0; ; i += 1000) { const page = un(await sb.from('expenses').select('spent_on,amount_lak').gte('spent_on', a).lte('spent_on', b).order('id').range(i, i + 999)); out.push(...page); if (page.length < 1000) return out } },
    customers: () => rpc('customer_list'), giveVoucher: (c, a, d, n) => rpc('give_voucher', {p_customer: c, p_amount: a, p_days: d, p_note: n}), cancelVoucher: id => rpc('cancel_voucher', {p_id: id}),
    myVouchers: t => rpc('my_vouchers', {p_token: t}), placeOrderVoucher: (p, v) => rpc('place_order_voucher', {p, p_voucher: v}),
    costs: async () => Object.fromEntries((await all(() => sb.from('variant_costs').select('*').order('variant_id'))).map(c => [c.variant_id, +c.cost_lak])),
    placeOrder: p => rpc('place_order', {p}),
    register: (n, ph, pin) => rpc('customer_register', {p_name: n, p_phone: ph, p_pin: pin}), login: (ph, pin) => rpc('customer_login', {p_phone: ph, p_pin: pin}),
    account: t => rpc('customer_me', {p_token: t}), saveAccount: (t, n, a) => rpc('customer_save', {p_token: t, p_name: n, p_address: a}), logout: t => rpc('customer_logout', {p_token: t}), cancelOrder: (t, id) => rpc('customer_cancel', {p_token: t, p_id: id}),
    addReview: p => rpc('add_review', {p}), setReview: (id, v) => rpc('set_review', {p_id: id, p_visible: v}),
    setVideo: (id, url) => rpc('set_product_video', {p_id: id, p_url: url}), reviewPhotos: id => rpc('review_photos', {p_product: id}), setColorImages: (id, map) => rpc('set_color_images', {p_id: id, p_map: map}), setImages: (id, images) => rpc('set_product_images', {p_id: id, p_images: images}), setPin: (ph, pin) => rpc('set_customer_pin', {p_phone: ph, p_pin: pin}), track: (no, ph) => rpc('track_order', {p_no: no, p_phone: ph}),
    async me() {
      const {data: {session}} = await sb.auth.getSession(); if (!session) return null;
      return un(await sb.from('staff').select('*').eq('user_id', session.user.id).maybeSingle());
    },
    signIn: async (email, password) => un(await sb.auth.signInWithPassword({email, password})),
    signUp: async (email, password, name) => un(await sb.auth.signUp({email, password, options: {data: {name}, emailRedirectTo: location.href.split('#')[0] + '#admin'}})),
    signOut: () => sb.auth.signOut(),
    recovery, linkError,
    resetPassword: async email => un(await sb.auth.resetPasswordForEmail(email, {redirectTo: location.origin + location.pathname})),
    newPassword: async password => { un(await sb.auth.updateUser({password})); api.recovery = false },
    orders: async () => un(await sb.from('orders').select('*, items:order_items(*)').order('id', {ascending: false}).limit(500)),
    createSale: p => rpc('create_sale', {p}), setStatus: (id, st, p = {}) => rpc('set_order_status', {p_id: id, p_status: st, p}), confirmPay: id => rpc('confirm_payment', {p_id: id}), requestCod: id => rpc('request_cod', {p_id: id}),
    saveProduct: p => rpc('save_product', {p}),
    deleteProduct: id => rpc('delete_product', {p_id: id}),
    receive: (v, q, c, cur, note) => rpc('receive_stock', {p_variant: v, p_qty: q, p_cost: c, p_currency: cur, p_note: note}),
    adjust: (v, n, note) => rpc('adjust_stock', {p_variant: v, p_count: n, p_note: note}),
    moves: async () => un(await sb.from('stock_moves').select('*').order('id', {ascending: false}).limit(100)),
    report: (a, b) => rpc('report', {p_from: a, p_to: b}),
    expenses: async (a, b) => un(await sb.from('expenses').select('*').gte('spent_on', a).lte('spent_on', b).order('spent_on', {ascending: false}).limit(500)),
    addExpense: p => rpc('add_expense', {p}), delExpense: id => rpc('delete_expense', {p_id: id}),
    saveSettings: p => rpc('save_settings', {p}), setQr: url => rpc('set_payment_qr', {p_url: url}), getNotify: () => rpc('get_notify'), setNotify: (c, t, u, h, on) => rpc('set_notify', {p_channel: c, p_token: t, p_user: u, p_hour: h, p_enabled: on}), testNotify: () => rpc('test_notify'),
    async uploadSlip(blob, path) {
      const {error} = await sb.storage.from('slips').upload(path, blob, {contentType: 'image/jpeg'});
      if (error && !/exists|duplicate/i.test(error.message)) throw error; return path
    },
    slipUrl: async path => un(await sb.storage.from('slips').createSignedUrl(path, 300)).signedUrl,
    staff: async () => un(await sb.from('staff').select('*').order('created_at')), setStaff: (u, n, r) => rpc('set_staff', {p_user: u, p_name: n, p_role: r}),
    async uploadVideo(file) {
      const ext = {'video/mp4': 'mp4', 'video/quicktime': 'mov', 'video/webm': 'webm'}[file.type]; if (!ext) throw new Error('bad_input');
      const path = `${crypto.randomUUID()}.${ext}`; un(await sb.storage.from('products').upload(path, file, {contentType: file.type, cacheControl: '31536000'}));
      return sb.storage.from('products').getPublicUrl(path).data.publicUrl;
    },
    async upload(blob) {
      const path = crypto.randomUUID() + '.jpg'; un(await sb.storage.from('products').upload(path, blob, {contentType: 'image/jpeg', cacheControl: '31536000'}));
      return sb.storage.from('products').getPublicUrl(path).data.publicUrl;
    }
  };
}
