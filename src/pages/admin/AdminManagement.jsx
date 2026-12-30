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
      const { data: { user } } = await supabase.auth.getUser();
      const cleanEmail = newEmail.trim().toLowerCase();

      const { error } = await supabase.from('approved_admins').insert([{
        email: cleanEmail,
        full_name: newName.trim() || cleanEmail.split('@')[0],
        added_by: user?.id,
        added_by_email: user?.email,
        is_active: true
      }]);

      if (error) {
        if (error.code === '23505') throw new Error('এই email আগে থেকেই admin হিসেবে আছে');
        throw error;
      }

      // User profile থাকলে role='admin' করে দিই
      await supabase.from('profiles').update({ role: 'admin' }).eq('email', cleanEmail);

      notifySuccess('Admin added successfully!');
      setNewEmail(''); setNewName(''); setModalOpen(false);
      fetchData();
    } catch (err) { notifyError(err.message); }
    finally { setAdding(false); }
  };

  // 🔥 Access Code জেনারেট (1 min validity)
  const handleGenerateCode = async (admin, minutes = 1) => {
    try {
      // ৬ ডিজিটের র‍্যান্ডম কোড
      const newCode = Math.floor(100000 + Math.random() * 900000).toString();
      const expiry = new Date(Date.now() + minutes * 60 * 1000).toISOString();

      const { error } = await supabase
        .from('approved_admins')
        .update({ access_code: newCode, access_code_expires_at: expiry })
        .eq('id', admin.id);

      if (error) throw error;
      notifySuccess(`Code for ${admin.email} generated: ${newCode} (valid ${minutes} min)`);
      fetchData();
      
      // কোড কপি করার জন্য clipbord-এ দেওয়ার চেষ্টা
      try {
        await navigator.clipboard.writeText(newCode);
        notifySuccess('Code copied to clipboard!');
      } catch {}
    } catch (err) {
      notifyError(err.message);
    }
  };

  const handleClearCode = async (admin) => {
    await supabase.from('approved_admins').update({ access_code: null, access_code_expires_at: null }).eq('id', admin.id);
    notifySuccess('Code cleared');
    fetchData();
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
            <p className="text-white/70 text-sm">Grand Admin only — Add or remove admins</p>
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

      {/* ট্যাব */}
      <div className="flex gap-2">
        <button onClick={() => setActiveTab('admins')} className={`px-4 py-2 rounded-lg text-sm font-bold transition ${activeTab === 'admins' ? 'bg-purple-600 text-white' : 'bg-white/10 text-white/70 hover:bg-white/20'}`}>
          <Shield className="w-4 h-4 inline mr-1.5" /> Approved Admins ({admins.length})
        </button>
        <button onClick={() => setActiveTab('users')} className={`px-4 py-2 rounded-lg text-sm font-bold transition ${activeTab === 'users' ? 'bg-purple-600 text-white' : 'bg-white/10 text-white/70 hover:bg-white/20'}`}>
          <Users className="w-4 h-4 inline mr-1.5" /> All Users ({users.length})
        </button>
      </div>

      {/* Admins List */}
      {activeTab === 'admins' && (
        <>
          {loading ? <Card variant="gaming" padding="lg" className="text-center text-white">Loading...</Card>
           : admins.length === 0 ? (
            <Card variant="gaming" padding="lg" className="text-center text-gray-400">
              কোনো Admin এখনো যোগ করা হয়নি। উপরের "Add Admin" বাটনে ক্লিক করুন।
            </Card>
          ) : (
            <div className="space-y-2">
              {admins.map(a => (
                <Card key={a.id} variant="gaming" padding="md">
                  <div className="flex items-center justify-between gap-3">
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
                        <p className="text-[10px] text-gray-500 mt-0.5">Added: {formatDateTime(a.created_at)}</p>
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
                  
                  {/* 🔥 Access Code Section */}
                  <div className="mt-3 pt-3 border-t border-gray-700">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div className="flex items-center gap-2">
                        <Lock className="w-4 h-4 text-purple-400" />
                        <span className="text-xs font-bold text-gray-400">Access Code:</span>
                        {a.access_code ? (
                          <>
                            <code className="px-2 py-0.5 bg-purple-500/20 text-purple-300 rounded font-mono text-sm font-bold tracking-widest">{a.access_code}</code>
                            {a.access_code_expires_at && (
                              <span className={`text-[10px] ${new Date(a.access_code_expires_at) > new Date() ? 'text-green-400' : 'text-red-400'}`}>
                                {new Date(a.access_code_expires_at) > new Date() ? '● Active' : '● Expired'}
                              </span>
                            )}
                          </>
                        ) : (
                          <span className="text-xs text-gray-500">Not set</span>
                        )}
                      </div>
                      <div className="flex gap-1.5 flex-wrap">
                        <button onClick={() => handleGenerateCode(a, 1)} className="px-2 py-1 bg-green-500/20 text-green-400 text-[10px] font-bold rounded hover:bg-green-500/30 transition">1 min</button>
                        <button onClick={() => handleGenerateCode(a, 5)} className="px-2 py-1 bg-yellow-500/20 text-yellow-400 text-[10px] font-bold rounded hover:bg-yellow-500/30 transition">5 min</button>
                        <button onClick={() => handleGenerateCode(a, 30)} className="px-2 py-1 bg-blue-500/20 text-blue-400 text-[10px] font-bold rounded hover:bg-blue-500/30 transition">30 min</button>
                        <button onClick={() => handleGenerateCode(a, 60)} className="px-2 py-1 bg-purple-500/20 text-purple-400 text-[10px] font-bold rounded hover:bg-purple-500/30 transition">1 hour</button>
                        {a.access_code && (
                          <button onClick={() => handleClearCode(a)} className="px-2 py-1 bg-red-500/20 text-red-400 text-[10px] font-bold rounded hover:bg-red-500/30 transition">Clear</button>
                        )}
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </>
      )}

      {/* Users List */}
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

      {/* Add Admin Modal */}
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
                ⚠️ এই ব্যক্তি Admin প্যানেলে ঢুকতে পারবে। তারা 2FA (OTP) সিকিউরিটি পাবে, কিন্তু আপনার Grand Admin-এর বিশেষ সিকিউরিটি চেক পাবে না।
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
