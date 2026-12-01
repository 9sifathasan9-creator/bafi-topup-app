import React, { useState, useEffect, useRef } from 'react';
import { Plus, Edit, Trash2, ChevronRight, ChevronLeft, Upload, Box } from 'lucide-react';
import { useNotifications } from '../../hooks/useNotifications';
import { supabase, uploadImage } from '../../supabaseClient';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';

const AdminGames = () => {
  const { notifySuccess, notifyError } = useNotifications();
  const [view, setView] = useState('games');
  const [selectedGame, setSelectedGame] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [games, setGames] = useState([]);
  const [categories, setCategories] = useState([]);
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState('game');
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  const [gameForm, setGameForm] = useState({ name: '', icon: '🎮', category: 'action', image_url: '' });
  const [catForm, setCatForm] = useState({ name: '', icon: '💎', description: '' });
  const [pkgForm, setPkgForm] = useState({ name: '', amount: '', price: '', image_url: '' });

  const fetchGames = async () => { setLoading(true); const { data } = await supabase.from('games').select('*').order('created_at', { ascending: false }); setGames(data || []); setLoading(false); };
  const fetchCategories = async (gameId) => { setLoading(true); const { data } = await supabase.from('game_categories').select('*').eq('game_id', gameId); setCategories(data || []); setLoading(false); };
  const fetchPackages = async (catId) => { setLoading(true); const { data } = await supabase.from('game_packages').select('*').eq('category_id', catId); setPackages(data || []); setLoading(false); };

  useEffect(() => { if (view === 'games') fetchGames(); }, [view]);
  useEffect(() => { if (view === 'categories' && selectedGame) fetchCategories(selectedGame.id); }, [view, selectedGame]);
  useEffect(() => { if (view === 'packages' && selectedCategory) fetchPackages(selectedCategory.id); }, [view, selectedCategory]);

  const handleOpenModal = (type, item = null) => {
    setModalType(type); setEditing(item); setModalOpen(true);
    if (type === 'game') setGameForm(item || { name: '', icon: '🎮', category: 'action', image_url: '' });
    if (type === 'category') setCatForm(item || { name: '', icon: '💎', description: '' });
    if (type === 'package') setPkgForm(item || { name: '', amount: '', price: '', image_url: '' });
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const url = await uploadImage(file, 'games');
    if (url) {
      if (modalType === 'game') setGameForm(prev => ({ ...prev, image_url: url }));
      if (modalType === 'package') setPkgForm(prev => ({ ...prev, image_url: url }));
    } else notifyError('Upload failed');
    setUploading(false);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (modalType === 'game') {
        const payload = { ...gameForm, price: 0 };
        if (editing) await supabase.from('games').update(payload).eq('id', editing.id);
        else await supabase.from('games').insert([payload]);
        fetchGames();
      } else if (modalType === 'category') {
        if (editing) await supabase.from('game_categories').update(catForm).eq('id', editing.id);
        else await supabase.from('game_categories').insert([{ ...catForm, game_id: selectedGame.id }]);
        fetchCategories(selectedGame.id);
      } else if (modalType === 'package') {
        const payload = { ...pkgForm, price: Number(pkgForm.price) };
        if (editing) await supabase.from('game_packages').update(payload).eq('id', editing.id);
        else await supabase.from('game_packages').insert([{ ...payload, category_id: selectedCategory.id }]);
        fetchPackages(selectedCategory.id);
      }
      notifySuccess('Saved!'); setModalOpen(false);
    } catch (err) { notifyError('Failed to save'); } finally { setSaving(false); }
  };

  const handleDelete = async (type, id) => {
    if (!window.confirm('Delete this?')) return;
    if (type === 'game') { await supabase.from('games').delete().eq('id', id); fetchGames(); }
    if (type === 'category') { await supabase.from('game_categories').delete().eq('id', id); fetchCategories(selectedGame.id); }
    if (type === 'package') { await supabase.from('game_packages').delete().eq('id', id); fetchPackages(selectedCategory.id); }
    notifySuccess('Deleted');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Manage Games</h1>
          <div className="flex items-center gap-1 text-xs text-white/70 mt-1">
            <span className="cursor-pointer hover:text-white" onClick={() => setView('games')}>Games</span>
            {selectedGame && <><ChevronRight className="w-3 h-3" /><span className="cursor-pointer hover:text-white" onClick={() => setView('categories')}>{selectedGame.name}</span></>}
            {selectedCategory && <><ChevronRight className="w-3 h-3" /><span>{selectedCategory.name}</span></>}
          </div>
        </div>
        <Button variant="primary" size="sm" leftIcon={Plus} onClick={() => handleOpenModal(view === 'games' ? 'game' : view === 'categories' ? 'category' : 'package')}>Add</Button>
      </div>

      {view === 'games' && (
        <div className="space-y-2">
          {loading ? <p className="text-white text-center">Loading...</p> : games.map((game) => (
            <Card key={game.id} variant="gaming" padding="sm" className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {game.image_url ? <img src={game.image_url} className="w-10 h-10 rounded object-cover" /> : <span className="text-2xl">{game.icon}</span>}
                <p className="font-bold text-white text-sm">{game.name}</p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => handleOpenModal('game', game)} className="p-1.5 text-blue-400 bg-blue-900/20 rounded"><Edit className="w-4 h-4" /></button>
                <button onClick={() => handleDelete('game', game.id)} className="p-1.5 text-red-400 bg-red-900/20 rounded"><Trash2 className="w-4 h-4" /></button>
                <button onClick={() => { setSelectedGame(game); setView('categories'); }} className="px-3 py-1.5 bg-purple-600 text-white text-xs font-bold rounded">Categories</button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {view === 'categories' && (
        <div className="space-y-2">
          <button onClick={() => { setView('games'); setSelectedGame(null); }} className="text-white text-sm flex items-center gap-1 mb-2"><ChevronLeft className="w-4 h-4" /> Back to Games</button>
          {categories.map((cat) => (
            <Card key={cat.id} variant="gaming" padding="sm" className="flex items-center justify-between">
              <div className="flex items-center gap-3"><span className="text-2xl">{cat.icon}</span><p className="font-bold text-white text-sm">{cat.name}</p></div>
              <div className="flex gap-2">
                <button onClick={() => handleOpenModal('category', cat)} className="p-1.5 text-blue-400 bg-blue-900/20 rounded"><Edit className="w-4 h-4" /></button>
                <button onClick={() => handleDelete('category', cat.id)} className="p-1.5 text-red-400 bg-red-900/20 rounded"><Trash2 className="w-4 h-4" /></button>
                <button onClick={() => { setSelectedCategory(cat); setView('packages'); }} className="px-3 py-1.5 bg-purple-600 text-white text-xs font-bold rounded">Packages</button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {view === 'packages' && (
        <div className="space-y-2">
          <button onClick={() => { setView('categories'); setSelectedCategory(null); }} className="text-white text-sm flex items-center gap-1 mb-2"><ChevronLeft className="w-4 h-4" /> Back to Categories</button>
          {packages.map((pkg) => (
            <Card key={pkg.id} variant="gaming" padding="sm" className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {pkg.image_url ? <img src={pkg.image_url} className="w-8 h-8 rounded object-cover" /> : <Box className="w-6 h-6 text-gray-400" />}
                <div><p className="font-bold text-white text-sm">{pkg.name} ({pkg.amount})</p><p className="text-xs text-purple-400 font-bold">৳{pkg.price}</p></div>
              </div>
              <div className="flex gap-2">
                <button onClick={() => handleOpenModal('package', pkg)} className="p-1.5 text-blue-400 bg-blue-900/20 rounded"><Edit className="w-4 h-4" /></button>
                <button onClick={() => handleDelete('package', pkg.id)} className="p-1.5 text-red-400 bg-red-900/20 rounded"><Trash2 className="w-4 h-4" /></button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={`${editing ? 'Edit' : 'Add'} ${modalType}`}>
        <div className="space-y-4">
          {modalType === 'game' && (
            <>
              <Input label="Game Name" value={gameForm.name} onChange={(e) => setGameForm({ ...gameForm, name: e.target.value })} />
              <Input label="Icon (Emoji)" value={gameForm.icon} onChange={(e) => setGameForm({ ...gameForm, icon: e.target.value })} />
              <div>
                <label className="block text-sm text-gray-300 mb-1">Game Image</label>
                <div className="flex gap-2">
                  <Input value={gameForm.image_url} onChange={(e) => setGameForm({ ...gameForm, image_url: e.target.value })} placeholder="Image URL" />
                  <Button variant="secondary" onClick={() => fileInputRef.current?.click()} loading={uploading} leftIcon={Upload}>Upload</Button>
                </div>
              </div>
            </>
          )}
          {modalType === 'category' && (
            <>
              <Input label="Category Name" value={catForm.name} onChange={(e) => setCatForm({ ...catForm, name: e.target.value })} />
              <Input label="Icon (Emoji)" value={catForm.icon} onChange={(e) => setCatForm({ ...catForm, icon: e.target.value })} />
            </>
          )}
          {modalType === 'package' && (
            <>
              <Input label="Package Name" value={pkgForm.name} onChange={(e) => setPkgForm({ ...pkgForm, name: e.target.value })} />
              <Input label="Amount" value={pkgForm.amount} onChange={(e) => setPkgForm({ ...pkgForm, amount: e.target.value })} />
              <Input label="Price (BDT)" type="number" value={pkgForm.price} onChange={(e) => setPkgForm({ ...pkgForm, price: e.target.value })} />
              <div>
                <label className="block text-sm text-gray-300 mb-1">Package Image</label>
                <div className="flex gap-2">
                  <Input value={pkgForm.image_url} onChange={(e) => setPkgForm({ ...pkgForm, image_url: e.target.value })} placeholder="Image URL" />
                  <Button variant="secondary" onClick={() => fileInputRef.current?.click()} loading={uploading} leftIcon={Upload}>Upload</Button>
                </div>
              </div>
            </>
          )}
          <input type="file" accept="image/*" ref={fileInputRef} onChange={handleImageUpload} className="hidden" />
          <div className="flex gap-3 mt-4">
            <Button variant="secondary" onClick={() => setModalOpen(false)} fullWidth>Cancel</Button>
            <Button variant="primary" onClick={handleSave} loading={saving} fullWidth>Save</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
export default AdminGames;
