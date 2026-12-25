// ต่อกับฐานข้อมูลจริง (Supabase)
function liveApi(cfg) {
  const sb = supabase.createClient(cfg.url, cfg.key);
  const un = ({data, error}) => { if (error) throw error; return data };
  const rpc = async (n, a) => un(await sb.rpc(n, a));
  // Supabase ส่งกลับครั้งละไม่เกิน 1,000 แถว จึงดึงต่อจนหมด
  const all = async (q, max = 20000) => { let r = []; for (let i = 0; i < max; i += 1000) { const d = un(await q().range(i, i + 999)); r = r.concat(d); if (d.length < 1000) break } return r };
  return {
    demo: false,
    settings: async () => un(await sb.from('settings').select('*').eq('id', 1).single()),
    async products() {
      const [p, v] = await Promise.all([all(() => sb.from('products').select('*').order('id', {ascending: false})), all(() => sb.from('variants').select('*').order('id'))]);
      const m = new Map(p.map(x => [x.id, {...x, variants: []}])); v.forEach(x => m.get(x.product_id)?.variants.push(x)); return [...m.values()];
    },
    costs: async () => Object.fromEntries((await all(() => sb.from('variant_costs').select('*').order('variant_id'))).map(c => [c.variant_id, +c.cost_lak])),
    placeOrder: p => rpc('place_order', {p}), track: (no, ph) => rpc('track_order', {p_no: no, p_phone: ph}),
    async me() {
      const {data: {session}} = await sb.auth.getSession(); if (!session) return null;
      return un(await sb.from('staff').select('*').eq('user_id', session.user.id).maybeSingle());
    },
    signIn: async (email, password) => un(await sb.auth.signInWithPassword({email, password})),
    signUp: async (email, password, name) => un(await sb.auth.signUp({email, password, options: {data: {name}, emailRedirectTo: location.href.split('#')[0] + '#admin'}})),
    signOut: () => sb.auth.signOut(),
    orders: async () => un(await sb.from('orders').select('*, items:order_items(*)').order('id', {ascending: false}).limit(500)),
    createSale: p => rpc('create_sale', {p}), setStatus: (id, st, p = {}) => rpc('set_order_status', {p_id: id, p_status: st, p}), confirmPay: id => rpc('confirm_payment', {p_id: id}),
    saveProduct: p => rpc('save_product', {p}),
    receive: (v, q, c, cur, note) => rpc('receive_stock', {p_variant: v, p_qty: q, p_cost: c, p_currency: cur, p_note: note}),
    adjust: (v, n, note) => rpc('adjust_stock', {p_variant: v, p_count: n, p_note: note}),
    moves: async () => un(await sb.from('stock_moves').select('*').order('id', {ascending: false}).limit(100)),
    report: (a, b) => rpc('report', {p_from: a, p_to: b}),
    expenses: async (a, b) => un(await sb.from('expenses').select('*').gte('spent_on', a).lte('spent_on', b).order('spent_on', {ascending: false}).limit(500)),
    addExpense: p => rpc('add_expense', {p}), delExpense: id => rpc('delete_expense', {p_id: id}),
    saveSettings: p => rpc('save_settings', {p}),
    staff: async () => un(await sb.from('staff').select('*').order('created_at')), setStaff: (u, n, r) => rpc('set_staff', {p_user: u, p_name: n, p_role: r}),
    async upload(blob) {
      const path = crypto.randomUUID() + '.jpg'; un(await sb.storage.from('products').upload(path, blob, {contentType: 'image/jpeg', cacheControl: '31536000'}));
      return sb.storage.from('products').getPublicUrl(path).data.publicUrl;
    }
  };
}
