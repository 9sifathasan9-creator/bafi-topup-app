import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
export const ADMIN_EMAIL = import.meta.env.VITE_ADMIN_EMAIL || '9sifathasan9@gmail.com';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export const doCopy = (text) => {
  if (navigator.clipboard) navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
  else fallbackCopy(text);
};
function fallbackCopy(text) {
  const el = document.createElement('textarea');
  el.value = text; el.style.position = 'fixed'; el.style.left = '-9999px';
  document.body.appendChild(el); el.select();
  try { document.execCommand('copy'); } catch (err) {}
  document.body.removeChild(el);
}

export const getGames = async () => { const { data } = await supabase.from('games').select('*').order('created_at', { ascending: false }); return data || []; };
export const getGameById = async (id) => { const { data } = await supabase.from('games').select('*').eq('id', id).single(); return data; };
export const addGame = async (game) => { const { data } = await supabase.from('games').insert([game]).select(); return data?.[0]; };
export const updateGame = async (id, updates) => { const { data } = await supabase.from('games').update(updates).eq('id', id).select(); return data?.[0]; };
export const deleteGame = async (id) => { const { error } = await supabase.from('games').delete().eq('id', id); return !error; };

export const getNotices = async () => { const { data } = await supabase.from('notices').select('*').order('created_at', { ascending: false }); return data || []; };
export const addNotice = async (notice) => { const { data } = await supabase.from('notices').insert([notice]).select(); return data?.[0]; };
export const updateNotice = async (id, updates) => { const { data } = await supabase.from('notices').update(updates).eq('id', id).select(); return data?.[0]; };
export const deleteNotice = async (id) => { const { error } = await supabase.from('notices').delete().eq('id', id); return !error; };

// Settings ফাংশন আপডেট
export const getSettings = async () => {
  const { data, error } = await supabase.from('settings').select('*').limit(1).maybeSingle();
  if (error && error.code !== 'PGRST116') console.error('Get Settings Error:', error);
  return data || { payment_number: '017XXXXXXXX', deposit_methods: ['bkash', 'nagad', 'rocket'], withdraw_methods: ['bkash', 'nagad', 'rocket'] };
};

export const updateSettings = async (updates) => {
  try {
    const { data: existing } = await supabase.from('settings').select('id').limit(1);
    if (existing && existing.length > 0) {
      const { data, error } = await supabase.from('settings').update({ ...updates, updated_at: new Date().toISOString() }).eq('id', existing[0].id).select();
      if (error) throw error;
      return data?.[0];
    } else {
      const { data, error } = await supabase.from('settings').insert([updates]).select();
      if (error) throw error;
      return data?.[0];
    }
  } catch (error) {
    console.error('Update Settings Error:', error);
    throw error; // Frontend-এ এরর পাঠানোর জন্য
  }
};

export const uploadImage = async (file, folder = 'general') => {
  try {
    const fileExt = file.name.split('.').pop();
    const fileName = `${folder}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}.${fileExt}`;
    const { error: uploadError } = await supabase.storage.from('images').upload(fileName, file);
    if (uploadError) throw uploadError;
    const { data } = supabase.storage.from('images').getPublicUrl(fileName);
    return data.publicUrl;
  } catch (error) { console.error(error); return null; }
};

export const getProfile = async (userId) => { const { data } = await supabase.from('profiles').select('*').eq('id', userId).single(); return data; };
export const updateProfile = async (userId, updates) => { const { data } = await supabase.from('profiles').update(updates).eq('id', userId).select(); return data?.[0]; };
export const getWallet = async (userId) => { const { data } = await supabase.from('wallets').select('*').eq('user_id', userId).single(); return data || { balance: 0 }; };
export const updateWallet = async (userId, balance) => { const { data } = await supabase.from('wallets').upsert({ user_id: userId, balance }, { onConflict: 'user_id' }).select(); return data?.[0]; };
export const getTransactions = async (userId) => { const { data } = await supabase.from('transactions').select('*').eq('user_id', userId).order('created_at', { ascending: false }); return data || []; };
export const addTransaction = async (transaction) => { const { data } = await supabase.from('transactions').insert([transaction]).select(); return data?.[0]; };
export const getOrders = async (userId) => { const { data } = await supabase.from('orders').select('*').eq('user_id', userId).order('created_at', { ascending: false }); return data || []; };
export const getAllOrders = async () => { const { data } = await supabase.from('orders').select('*').order('created_at', { ascending: false }); return data || []; };
export const addOrder = async (order) => { const { data } = await supabase.from('orders').insert([order]).select(); return data?.[0]; };
export const updateOrder = async (id, updates) => { const { data } = await supabase.from('orders').update({ ...updates, updated_at: new Date().toISOString() }).eq('id', id).select(); return data?.[0]; };
export const getReviews = async (gameId) => { const { data } = await supabase.from('reviews').select('*').eq('game_id', gameId).order('created_at', { ascending: false }); return data || []; };
export const addReview = async (review) => { const { data } = await supabase.from('reviews').insert([review]).select(); return data?.[0]; };
export const deleteReview = async (id) => { const { error } = await supabase.from('reviews').delete().eq('id', id); return !error; };
export const getFavorites = async (userId) => { const { data } = await supabase.from('favorites').select('*').eq('user_id', userId); return data || []; };
export const toggleFavorite = async (userId, gameId) => { const { data: existing } = await supabase.from('favorites').select('id').eq('user_id', userId).eq('game_id', gameId).single(); if (existing) { await supabase.from('favorites').delete().eq('id', existing.id); return false; } await supabase.from('favorites').insert([{ user_id: userId, game_id: gameId }]); return true; };
export const getCoupons = async () => { const { data } = await supabase.from('coupons').select('*').order('created_at', { ascending: false }); return data || []; };
export const validateCoupon = async (code) => { const { data } = await supabase.from('coupons').select('*').eq('code', code).eq('active', true).single(); return data; };
export const addCoupon = async (coupon) => { const { data } = await supabase.from('coupons').insert([coupon]).select(); return data?.[0]; };
export const getReferralCode = async (userId) => { const { data } = await supabase.from('profiles').select('referral_code').eq('id', userId).single(); return data?.referral_code; };
export const getReferrals = async (userId) => { const { data } = await supabase.from('referrals').select('*').eq('referrer_id', userId); return data || []; };
export const getTickets = async (userId) => { const { data } = await supabase.from('tickets').select('*').eq('user_id', userId).order('created_at', { ascending: false }); return data || []; };
export const addTicket = async (ticket) => { const { data } = await supabase.from('tickets').insert([ticket]).select(); return data?.[0]; };
export const getAnalytics = async () => { const [usersRes, gamesRes, ordersRes, txRes] = await Promise.all([supabase.from('profiles').select('*', { count: 'exact', head: true }), supabase.from('games').select('*', { count: 'exact', head: true }), supabase.from('orders').select('*', { count: 'exact', head: true }), supabase.from('transactions').select('*', { count: 'exact', head: true })]); return { totalUsers: usersRes.count || 0, totalGames: gamesRes.count || 0, totalOrders: ordersRes.count || 0, totalTransactions: txRes.count || 0 }; };
