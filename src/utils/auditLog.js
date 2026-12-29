import { supabase, ADMIN_EMAIL } from '../supabaseClient';

export const logAdminAction = async (action, targetType = null, targetId = null, details = {}) => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    
    const isGrandAdmin = user.email === ADMIN_EMAIL;
    const actorRole = isGrandAdmin ? 'grand_admin' : 'admin';
    const actorName = user.user_metadata?.full_name || user.email?.split('@')[0] || 'Admin';
    
    await supabase.from('audit_logs').insert([{
      actor_id: user.id,
      actor_email: user.email,
      actor_name: actorName,
      actor_role: actorRole,
      action,
      target_type: targetType,
      target_id: targetId,
      details
    }]);
  } catch (err) {
    console.error('Audit log failed:', err);
  }
};
