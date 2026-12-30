import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, UserPlus, Trash2, Shield, Crown, Users, RefreshCw, Check, X, Lock } from 'lucide-react';
import { supabase } from '../../supabaseClient';
import { useNotifications } from '../../hooks/useNotifications';
import { formatDateTime } from '../../utils/formatters';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';

const AdminManagement = () => {
  const navigate = useNavigate();
  const { notifySuccess, notifyError } = useNotifications();
  const [admins, setAdmins] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [newEmail, setNewEmail] = useState('');
  const [newName, setNewName] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('admins');
  // 🔥 Manual code inputs per admin
  const [manualCodes, setManualCodes] = useState({});

  const fetchData = async () => {
    setLoading(true);
    try {
      const { data: adm } = await supabase.from('approved_admins').select('*').order('created_at', { ascending: false });
      const { data: usr } = await supabase.from('profiles').select('*').order('created_at', { ascending: false });
      setAdmins(adm || []);
      setUsers(usr || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const handleAddAdmin = async () => {
    if (!newEmail.trim() || !newEmail.includes('@')) return notifyError('Valid email required');
    setAdding(true);
    try {
      const cleanEmail = newEmail.trim().toLowerCase();
      const { data, error } = await supabase.rpc('add_approved_admin', {
        p_email: cleanEmail,
        p_full_name: newName.trim() || cleanEmail.split('@')[0]
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      await supabase.from('profiles').update({ role: 'admin' }).eq('email', cleanEmail);
      notifySuccess('Admin added successfully!');
      setNewEmail(''); setNewName(''); setModalOpen(false);
      fetchData();
    } catch (err) { notifyError(err.message); }
    finally { setAdding(false); }
  };

  const handleRemoveAdmin = async (id, email) => {
    if (!window.confirm(`Remove ${email} from admins?`)) return;
    try {
      await supabase.from('approved_admins').delete().eq('id', id);
      await supabase.from('profiles').update({ role: 'user' }).eq('email', email);
      notifySuccess('Admin removed');
      fetchData();
    } catch (err) { notifyError('Failed to remove'); }
  };

  const handleToggleActive = async (admin) => {
    try {
      await supabase.from('approved_admins').update({ is_active: !admin.is_active }).eq('id', admin.id);
      notifySuccess(admin.is_active ? 'Admin deactivated' : 'Admin activated');
      fetchData();
    } catch (err) { notifyError('Failed to update'); }
  };

  // 🔥 NEW: Manual code set (Grand Admin নিজে টাইপ করবে)
  const handleSetManualCode = async (admin) => {
    const input = manualCodes[admin.id];
    if (!input?.code?.trim()) return notifyError('Please type a code');
    if (!input?.minutes) return notifyError('Please set validity minutes');
    
    const minutes = parseInt(input.minutes, 10);
    if (isNaN(minutes) || minutes < 1) return notifyError('Minutes must be > 0');
    if (input.code.trim().length < 4) return notifyError('Code must be at least 4 characters');
    
    const expiry = new Date(Date.now() + minutes * 60 * 1000).toISOString();
    try {
      const { error } = await supabase
        .from('approved_admins')
        .update({ access_code: input.code.trim().toUpperCase(), access_code_expires_at: expiry })
        .eq('id', admin.id);
      if (error) throw error;
      notifySuccess(`Code "${input.code.toUpperCase()}" set for ${admin.email} (valid ${minutes} min)`);
      setManualCodes(prev => ({ ...prev, [admin.id]: { code: '', minutes: '' } }));
      fetchData();
    } catch (err) { notifyError(err.message); }
  };

  const handleClearCode = async (admin) => {
    if (!window.confirm('Clear access code for this admin?')) return;
    await supabase.from('approved_admins').update({ access_code: null, access_code_expires_at: null }).eq('id', admin.id);
    notifySuccess('Code cleared');
    fetchData();
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="p-1.5 bg-white/10 hover:bg-white/20 text-white rounded-lg transition">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-white flex items-center gap-2">
              <Crown className="w-6 h-6 text-yellow-400" /> Manage Admins
            </h1>
            <p className="text-white/70 text-sm">Grand Admin only — Add admins & assign access codes</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={fetchData} className="p-2 bg-white/10 hover:bg-white/20 text-white rounded-lg transition">
            <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <Button variant="primary" size="sm" leftIcon={UserPlus} onClick={() => setModalOpen(true)}>
            Add Admin
          </Button>
        </div>
      </div>

      <div className="flex gap-2">
        <button onClick={() => setActiveTab('admins')} className={`px-4 py-2 rounded-lg text-sm font-bold transition ${activeTab === 'admins' ? 'bg-purple-600 text-white' : 'bg-white/10 text-white/70 hover:bg-white/20'}`}>
          <Shield className="w-4 h-4 inline mr-1.5" /> Approved Admins ({admins.length})
        </button>
        <button onClick={() => setActiveTab('users')} className={`px-4 py-2 rounded-lg text-sm font-bold transition ${activeTab === 'users' ? 'bg-purple-600 text-white' : 'bg-white/10 text-white/70 hover:bg-white/20'}`}>
          <Users className="w-4 h-4 inline mr-1.5" /> All Users ({users.length})
        </button>
      </div>

      {activeTab === 'admins' && (
        <>
          {loading ? <Card variant="gaming" padding="lg" className="text-center text-white">Loading...</Card>
           : admins.length === 0 ? (
            <Card variant="gaming" padding="lg" className="text-center text-gray-400">
              No admins yet. Click "Add Admin" above.
            </Card>
          ) : (
            <div className="space-y-3">
              {admins.map(a => {
                const input = manualCodes[a.id] || { code: '', minutes: '' };
                const isActiveCode = a.access_code && a.access_code_expires_at && new Date(a.access_code_expires_at) > new Date();
                
                return (
                  <Card key={a.id} variant="gaming" padding="md">
                    {/* Admin Info */}
                    <div className="flex items-center justify-between gap-3 mb-3">
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <div className="w-10 h-10 rounded-full bg-purple-900/40 flex items-center justify-center flex-shrink-0">
                          <Shield className="w-5 h-5 text-purple-400" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <p className="font-bold text-white text-sm truncate">{a.full_name || a.email}</p>
                            <Badge variant={a.is_active ? 'success' : 'gray'} size="sm">
                              {a.is_active ? 'Active' : 'Inactive'}
                            </Badge>
                          </div>
                          <p className="text-xs text-gray-400 truncate">{a.email}</p>
                        </div>
                      </div>
                      <div className="flex gap-1">
                        <button onClick={() => handleToggleActive(a)} className={`p-2 rounded-lg transition ${a.is_active ? 'text-yellow-400 hover:bg-yellow-500/20' : 'text-green-400 hover:bg-green-500/20'}`} title={a.is_active ? 'Deactivate' : 'Activate'}>
                          {a.is_active ? <X className="w-4 h-4" /> : <Check className="w-4 h-4" />}
                        </button>
                        <button onClick={() => handleRemoveAdmin(a.id, a.email)} className="p-2 text-red-400 hover:bg-red-500/20 rounded-lg transition" title="Delete">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Access Code Section */}
                    <div className="pt-3 border-t border-gray-700">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <Lock className="w-4 h-4 text-purple-400" />
                          <span className="text-xs font-bold text-gray-300">Special Access Code</span>
                        </div>
                        {a.access_code && (
                          <button onClick={() => handleClearCode(a)} className="px-2 py-1 bg-red-500/20 text-red-400 text-[10px] font-bold rounded hover:bg-red-500/30 transition">
                            Clear Code
                          </button>
                        )}
                      </div>

                      {/* Current code display */}
                      {a.access_code ? (
                        <div className={`mb-3 p-2 rounded-lg border ${isActiveCode ? 'bg-green-500/10 border-green-500/30' : 'bg-red-500/10 border-red-500/30'}`}>
                          <div className="flex items-center gap-2 flex-wrap">
                            <code className={`px-2 py-0.5 rounded font-mono text-sm font-bold tracking-widest ${isActiveCode ? 'bg-green-500/20 text-green-300' : 'bg-red-500/20 text-red-300 line-through'}`}>
                              {a.access_code}
                            </code>
                            <span className={`text-[10px] font-bold ${isActiveCode ? 'text-green-400' : 'text-red-400'}`}>
                              {isActiveCode ? '● Active' : '● Expired'}
                            </span>
                          </div>
                          {a.access_code_expires_at && (
                            <p className="text-[10px] text-gray-400 mt-1">
                              Expires: {new Date(a.access_code_expires_at).toLocaleString()}
                            </p>
                          )}
                        </div>
                      ) : (
                        <p className="text-xs text-gray-500 mb-3">No code set — this admin cannot login yet.</p>
                      )}

                      {/* Manual input for new code */}
                      <div className="grid grid-cols-1 sm:grid-cols-[1fr_100px_auto] gap-2 items-end">
                        <div>
                          <label className="block text-[10px] text-gray-400 mb-1">New Code (you decide)</label>
                          <input
                            type="text"
                            value={input.code}
                            onChange={(e) => setManualCodes(prev => ({ ...prev, [a.id]: { ...prev[a.id], code: e.target.value.toUpperCase() } }))}
                            placeholder="e.g. BAFI2024"
                            className="w-full px-3 py-2 bg-gray-900 border border-gray-600 rounded-lg text-sm font-mono text-white outline-none focus:border-purple-500"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] text-gray-400 mb-1">Valid (min)</label>
                          <input
                            type="number"
                            min="1"
                            value={input.minutes}
                            onChange={(e) => setManualCodes(prev => ({ ...prev, [a.id]: { ...prev[a.id], minutes: e.target.value } }))}
                            placeholder="5"
                            className="w-full px-3 py-2 bg-gray-900 border border-gray-600 rounded-lg text-sm text-white outline-none focus:border-purple-500"
                          />
                        </div>
                        <button
                          onClick={() => handleSetManualCode(a)}
                          disabled={!input.code.trim() || !input.minutes}
                          className="px-4 py-2 bg-gradient-to-r from-green-600 to-green-500 text-white text-xs font-bold rounded-lg hover:shadow-lg transition disabled:opacity-40 whitespace-nowrap"
                        >
                          Set Code
                        </button>
                      </div>

                      {/* Quick duration buttons */}
                      <div className="mt-2 flex gap-1.5 flex-wrap items-center">
                        <span className="text-[10px] text-gray-500">Quick:</span>
                        {[1, 5, 15, 30, 60, 120].map(m => (
                          <button
                            key={m}
                            onClick={() => setManualCodes(prev => ({ ...prev, [a.id]: { ...prev[a.id], minutes: String(m) } }))}
                            className="text-[10px] px-2 py-0.5 bg-gray-700 text-gray-300 rounded hover:bg-gray-600 transition"
                          >
                            {m < 60 ? `${m}m` : `${m/60}h`}
                          </button>
                        ))}
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </>
      )}

      {activeTab === 'users' && (
        <Card variant="gaming" padding="none" className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-800">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase">User</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase">BAFI ID</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase">Role</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-700">
                {users.map(u => {
                  const isAdminEmail = admins.some(a => a.email === u.email);
                  return (
                    <tr key={u.id} className="hover:bg-gray-800/50">
                      <td className="px-4 py-3 text-sm text-white">{u.full_name || '—'}<br /><span className="text-xs text-gray-500">{u.email}</span></td>
                      <td className="px-4 py-3 text-xs font-mono text-purple-400">{u.unique_id || 'N/A'}</td>
                      <td className="px-4 py-3"><Badge variant={isAdminEmail ? 'warning' : 'gray'} size="sm">{isAdminEmail ? 'Admin' : 'User'}</Badge></td>
                      <td className="px-4 py-3 text-xs text-gray-500">{formatDateTime(u.created_at)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={() => setModalOpen(false)}>
          <div className="w-full max-w-md bg-gray-800 rounded-2xl p-6 border border-gray-700" onClick={e => e.stopPropagation()}>
            <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-purple-400" /> Add New Admin
            </h2>
            <div className="space-y-3">
              <Input label="Email Address" value={newEmail} onChange={e => setNewEmail(e.target.value)} placeholder="admin@example.com" required />
              <Input label="Full Name (Optional)" value={newName} onChange={e => setNewName(e.target.value)} placeholder="John Doe" />
              <p className="text-xs text-gray-400 bg-yellow-500/10 border-l-4 border-yellow-500 p-3 rounded">
                ⚠️ This person can login to Admin Panel after 2FA + the special access code you set.
              </p>
              <div className="flex gap-3 pt-2">
                <Button variant="secondary" onClick={() => setModalOpen(false)} fullWidth>Cancel</Button>
                <Button variant="primary" onClick={handleAddAdmin} loading={adding} fullWidth>Add Admin</Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminManagement;
