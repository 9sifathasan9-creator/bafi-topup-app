import React, { useState, useEffect, useRef } from 'react';
import { Plus, Edit, Trash2, ChevronRight, ChevronLeft, Upload, Globe } from 'lucide-react';
import { useNotifications } from '../../hooks/useNotifications';
import { supabase, uploadImage } from '../../supabaseClient';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';

const AdminGames = () => {
  const { notifySuccess, notifyError } = useNotifications();
  
  // ভিউ স্টেট: 'games' | 'categories' | 'regions' | 'packages'
  const [view, setView] = useState('games'); 
  const [selectedGame, setSelectedGame] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedRegion, setSelectedRegion] = useState(null);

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

  const [gameForm, setGameForm] = useState({ name: '', icon: '🎮', category: 'action', image_url: '', regions: 'Global' });
  const [catForm, setCatForm] = useState({ name: '', icon: '💎', description: '', image_url: '' });
  const [pkgForm, setPkgForm] = useState({ name: '', amount: '', price: '', image_url: '' });

  // ফেচ ফাংশন
  const fetchGames = async () => { setLoading(true); const { data } = await supabase.from('games').select('*').order('created_at', { ascending: false }); setGames(data || []); setLoading(false); };
  const fetchCategories = async (gameId) => { setLoading(true); const { data } = await supabase.from('game_categories').select('*').eq('game_id', gameId); setCategories(data || []); setLoading(false); };
  const fetchPackages = async (catId, region) => { 
    setLoading(true); 
    const { data } = await supabase.from('game_packages').select('*').eq('category_id', catId).eq('region', region); 
    setPackages(data || []); 
    setLoading(false); 
  };

  useEffect(() => { if (view === 'games') fetchGames(); }, [view]);
  useEffect(() => { if (view === 'categories' && selectedGame) fetchCategories(selectedGame.id); }, [view, selectedGame]);
  useEffect(() => { if (view === 'packages' && selectedCategory && selectedRegion) fetchPackages(selectedCategory.id, selectedRegion); }, [view, selectedCategory, selectedRegion]);

  const handleOpenModal = (type, item = null) => {
    setModalType(type); setEditing(item); setModalOpen(true);
    if (type === 'game') setGameForm(item ? { ...item, regions: item.regions ? item.regions.join(', ') : 'Global' } : { name: '', icon: '🎮', category: 'action', image_url: '', regions: 'Global' });
    if (type === 'category') setCatForm(item || { name: '', icon: '💎', description: '', image_url: '' });
    if (type === 'package') setPkgForm(item || { name: '', amount: '', price: '', image_url: '' });
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0]; if (!file) return;
    setUploading(true); const url = await uploadImage(file, modalType);
    if (url) {
      if (modalType === 'game') setGameForm(prev => ({ ...prev, image_url: url }));
      if (modalType === 'category') setCatForm(prev => ({ ...prev, image_url: url }));
      if (modalType === 'package') setPkgForm(prev => ({ ...prev, image_url: url }));
    } else notifyError('Upload failed');
    setUploading(false);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (modalType === 'game') {
        const payload = { ...gameForm, price: 0, regions: gameForm.regions.split(',').map(r => r.trim()) };
        if (editing) await supabase.from('games').update(payload).eq('id', editing.id);
        else await supabase.from('games').insert([payload]);
        fetchGames();
      } else if (modalType === 'category') {
        if (editing) await supabase.from('game_categories').update(catForm).eq('id', editing.id);
        else await supabase.from('game_categories').insert([{ ...catForm, game_id: selectedGame.id }]);
        fetchCategories(selectedGame.id);
      } else if (modalType === 'package') {
        const payload = { ...pkgForm, price: Number(pkgForm.price), region: selectedRegion };
        if (editing) await supabase.from('game_packages').update(payload).eq('id', editing.id);
        else await supabase.from('game_packages').insert([{ ...payload, category_id: selectedCategory.id }]);
        fetchPackages(selectedCategory.id, selectedRegion);
      }
      notifySuccess('Saved!'); setModalOpen(false);
    } catch (err) { notifyError('Failed to save'); } finally { setSaving(false); }
  };

  const handleDelete = async (type, id) => {
    if (!window.confirm('Delete this?')) return;
    if (type === 'game') { await supabase.from('games').delete().eq('id', id); fetchGames(); }
    if (type === 'category') { await supabase.from('game_categories').delete().eq('id', id); fetchCategories(selectedGame.id); }
    if (type === 'package') { await supabase.from('game_packages').delete().eq('id', id); fetchPackages(selectedCategory.id, selectedRegion); }
    notifySuccess('Deleted');
  };

  const renderGrid = (items, type) => (
    <div className="grid grid-cols-2 gap-3">
      {items.map((item) => (
        <div key={item.id} className="relative aspect-[3/4] rounded-2xl overflow-hidden border border-white/10 shadow-lg bg-gray-900 group">
          {item.image_url ? (
            <img src={item.image_url} alt={item.name} className="absolute inset-0 w-full h-full object-cover" />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-purple-900/60 to-gray-900">
              <span className="text-5xl opacity-50">{item.icon || (type==='region' ? <Globe/> : '📦')}</span>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0f0f17] via-[#0f0f17]/40 to-transparent"></div>
          <div className="absolute bottom-0 left-0 right-0 p-3 z-10">
            <h3 className="text-lg font-bold text-white leading-tight truncate">{item.name}</h3>
            {type === 'package' && <p className="text-sm font-bold text-purple-400">৳{item.price}</p>}
          </div>
          
          <div className="absolute top-2 right-2 flex flex-col gap-1 z-20 opacity-0 group-hover:opacity-100 transition">
            {type !== 'region' && <button onClick={(e) => { e.stopPropagation(); handleOpenModal(type, item); }} className="p-1.5 bg-black/60 text-blue-400 rounded-lg backdrop-blur"><Edit className="w-4 h-4" /></button>}
            {type !== 'region' && <button onClick={(e) => { e.stopPropagation(); handleDelete(type, item.id); }} className="p-1.5 bg-black/60 text-red-400 rounded-lg backdrop-blur"><Trash2 className="w-4 h-4" /></button>}
          </div>
          
          <div className="absolute inset-0 z-10 cursor-pointer" onClick={() => {
            if (type === 'game') { setSelectedGame(item); setView('categories'); }
            if (type === 'category') { setSelectedCategory(item); setView('regions'); }
            if (type === 'region') { setSelectedRegion(item.name); setView('packages'); }
          }} />
        </div>
      ))}
    </div>
  );

  // গেমের রিজিওনগুলোকে অবজেক্টের লিস্টে রূপান্তর করা
  const gameRegionsList = (selectedGame?.regions || ['Global']).map(r => ({ id: r, name: r, icon: '🌍' }));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white capitalize">Manage {view}</h1>
          <div className="flex items-center gap-1 text-xs text-white/70 mt-1">
            <span className="cursor-pointer hover:text-white" onClick={() => setView('games')}>Games</span>
            {selectedGame && <><ChevronRight className="w-3 h-3" /><span className="cursor-pointer hover:text-white" onClick={() => setView('categories')}>{selectedGame.name}</span></>}
            {selectedCategory && <><ChevronRight className="w-3 h-3" /><span className="cursor-pointer hover:text-white" onClick={() => setView('regions')}>{selectedCategory.name}</span></>}
            {selectedRegion && <><ChevronRight className="w-3 h-3" /><span>{selectedRegion}</span></>}
          </div>
        </div>
        {view !== 'regions' && (
          <Button variant="primary" size="sm" leftIcon={Plus} onClick={() => handleOpenModal(view === 'games' ? 'game' : view === 'categories' ? 'category' : 'package')}>Add</Button>
        )}
      </div>

      {view === 'categories' && <button onClick={() => { setView('games'); setSelectedGame(null); }} className="text-white text-sm flex items-center gap-1 mb-2"><ChevronLeft className="w-4 h-4" /> Back to Games</button>}
      {view === 'regions' && <button onClick={() => { setView('categories'); setSelectedCategory(null); }} className="text-white text-sm flex items-center gap-1 mb-2"><ChevronLeft className="w-4 h-4" /> Back to Categories</button>}
      {view === 'packages' && <button onClick={() => { setView('regions'); setSelectedRegion(null); }} className="text-white text-sm flex items-center gap-1 mb-2"><ChevronLeft className="w-4 h-4" /> Back to Regions</button>}

      {loading ? <p className="text-white text-center">Loading...</p> : (
        <>
          {view === 'games' && renderGrid(games, 'game')}
          {view === 'categories' && renderGrid(categories, 'category')}
          {view === 'regions' && renderGrid(gameRegionsList, 'region')}
          {view === 'packages' && renderGrid(packages, 'package')}
        </>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={`${editing ? 'Edit' : 'Add'} ${modalType}`}>
        <div className="space-y-4">
          {modalType === 'game' && (
            <>
              <Input label="Game Name" value={gameForm.name} onChange={(e) => setGameForm({ ...gameForm, name: e.target.value })} />
              <Input label="Regions (Comma separated)" value={gameForm.regions} onChange={(e) => setGameForm({ ...gameForm, regions: e.target.value })} placeholder="Global, Asia, Bangladesh" />
              <Input label="Image URL" value={gameForm.image_url} onChange={(e) => setGameForm({ ...gameForm, image_url: e.target.value })} />
            </>
          )}
          {modalType === 'category' && (
            <>
              <Input label="Category Name" value={catForm.name} onChange={(e) => setCatForm({ ...catForm, name: e.target.value })} />
              <Input label="Image URL" value={catForm.image_url} onChange={(e) => setCatForm({ ...catForm, image_url: e.target.value })} />
            </>
          )}
          {modalType === 'package' && (
            <>
              <Input label="Package Name" value={pkgForm.name} onChange={(e) => setPkgForm({ ...pkgForm, name: e.target.value })} />
              <Input label="Amount" value={pkgForm.amount} onChange={(e) => setPkgForm({ ...pkgForm, amount: e.target.value })} />
              <Input label="Price (BDT)" type="number" value={pkgForm.price} onChange={(e) => setPkgForm({ ...pkgForm, price: e.target.value })} />
              <Input label="Image URL" value={pkgForm.image_url} onChange={(e) => setPkgForm({ ...pkgForm, image_url: e.target.value })} />
            </>
          )}
          <input type="file" accept="image/*" ref={fileInputRef} onChange={handleImageUpload} className="hidden" />
          <Button variant="secondary" onClick={() => fileInputRef.current?.click()} loading={uploading} leftIcon={Upload} fullWidth>Upload Image</Button>
          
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
