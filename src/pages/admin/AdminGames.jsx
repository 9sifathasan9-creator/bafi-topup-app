import React, { useState, useEffect, useRef } from 'react';
import { Plus, Edit, Trash2, ChevronRight, ChevronLeft, Upload } from 'lucide-react';
import { useNotifications } from '../../hooks/useNotifications';
import { supabase, uploadImage } from '../../supabaseClient';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import ImageCropper from '../../components/ui/ImageCropper';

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
  const [cropImageSrc, setCropImageSrc] = useState(null);
  const [cropType, setCropType] = useState(null);
  const fileInputRef = useRef(null);

  const [gameForm, setGameForm] = useState({ name: '', icon: '🎮', category: 'action', image_url: '' });
  const [catForm, setCatForm] = useState({ name: '', icon: '💎', description: '', image_url: '', regions: 'Global, Asia' });
  const [pkgForm, setPkgForm] = useState({ name: '', amount: '', price: '', image_url: '', region: 'Global' });

  const fetchGames = async () => { setLoading(true); const { data } = await supabase.from('games').select('*').order('created_at', { ascending: false }); setGames(data || []); setLoading(false); };
  const fetchCategories = async (gameId) => { setLoading(true); const { data } = await supabase.from('game_categories').select('*').eq('game_id', gameId); setCategories(data || []); setLoading(false); };
  const fetchPackages = async (catId) => { setLoading(true); const { data } = await supabase.from('game_packages').select('*').eq('category_id', catId); setPackages(data || []); setLoading(false); };

  useEffect(() => { if (view === 'games') fetchGames(); }, [view]);
  useEffect(() => { if (view === 'categories' && selectedGame) fetchCategories(selectedGame.id); }, [view, selectedGame]);
  useEffect(() => { if (view === 'packages' && selectedCategory) fetchPackages(selectedCategory.id); }, [view, selectedCategory]);

  const handleOpenModal = (type, item = null) => {
    setModalType(type); setEditing(item); setModalOpen(true);
    if (type === 'game') setGameForm(item ? { ...item, regions: item.regions ? item.regions.join(', ') : 'Global' } : { name: '', icon: '🎮', category: 'action', image_url: '', regions: 'Global' });
    if (type === 'category') setCatForm(item ? { ...item, regions: item.regions ? item.regions.join(', ') : 'Global' } : { name: '', icon: '💎', description: '', image_url: '', regions: 'Global' });
    if (type === 'package') setPkgForm(item || { name: '', amount: '', price: '', image_url: '', region: selectedGame?.regions?.[0] || 'Global' });
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => { setCropImageSrc(reader.result); setCropType(modalType); };
    reader.readAsDataURL(file);
    e.target.value = null;
  };

  const handleCroppedImage = async (croppedFile) => {
    setCropImageSrc(null);
    setUploading(true);
    const url = await uploadImage(croppedFile, cropType);
    if (url) {
      if (cropType === 'game') setGameForm(prev => ({ ...prev, image_url: url }));
      if (cropType === 'category') setCatForm(prev => ({ ...prev, image_url: url }));
      if (cropType === 'package') setPkgForm(prev => ({ ...prev, image_url: url }));
      notifySuccess('Image Uploaded');
    } else notifyError('Upload failed');
    setUploading(false);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (modalType === 'game') {
        const payload = { ...gameForm, price: 0, regions: typeof gameForm.regions === 'string' ? gameForm.regions.split(',').map(r => r.trim()) : gameForm.regions };
        if (editing) await supabase.from('games').update(payload).eq('id', editing.id);
        else await supabase.from('games').insert([payload]);
        fetchGames();
      } else if (modalType === 'category') {
        const catPayload = { ...catForm, regions: catForm.regions.split(',').map(r => r.trim()).filter(Boolean) };
        if (editing) await supabase.from('game_categories').update(catPayload).eq('id', editing.id);
        else await supabase.from('game_categories').insert([{ ...catPayload, game_id: selectedGame.id }]);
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

  const renderGrid = (items, type) => (
    <div className="grid grid-cols-2 gap-3">
      {items.map((item) => (
        <div key={item.id} className="relative aspect-[3/4] rounded-2xl overflow-hidden border border-white/10 shadow-lg bg-gray-900 group">
          {item.image_url ? (
            <img src={item.image_url} alt={item.name} className="absolute inset-0 w-full h-full object-cover" />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-purple-900/60 to-gray-900">
              <span className="text-5xl opacity-50">{item.icon || '📦'}</span>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0f0f17] via-[#0f0f17]/40 to-transparent"></div>
          <div className="absolute bottom-0 left-0 right-0 p-3 z-10">
            <h3 className="text-lg font-bold text-white leading-tight truncate">{item.name}</h3>
            {type === 'package' && <p className="text-sm font-bold text-purple-400">৳{item.price}</p>}
          </div>
          
          {/* Action Buttons */}
          <div className="absolute top-2 right-2 flex flex-col gap-1 z-20 opacity-0 group-hover:opacity-100 transition">
            <button onClick={() => handleOpenModal(type, item)} className="p-1.5 bg-black/60 text-blue-400 rounded-lg backdrop-blur"><Edit className="w-4 h-4" /></button>
            <button onClick={() => handleDelete(type, item.id)} className="p-1.5 bg-black/60 text-red-400 rounded-lg backdrop-blur"><Trash2 className="w-4 h-4" /></button>
          </div>
          
          <div className="absolute inset-0 z-10 cursor-pointer" onClick={() => {
            if (type === 'game') { setSelectedGame(item); setView('categories'); }
            if (type === 'category') { setSelectedCategory(item); setView('packages'); }
          }} />
        </div>
      ))}
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Manage {view}</h1>
          <div className="flex items-center gap-1 text-xs text-white/70 mt-1">
            <span className="cursor-pointer hover:text-white" onClick={() => setView('games')}>Games</span>
            {selectedGame && <><ChevronRight className="w-3 h-3" /><span className="cursor-pointer hover:text-white" onClick={() => setView('categories')}>{selectedGame.name}</span></>}
            {selectedCategory && <><ChevronRight className="w-3 h-3" /><span>{selectedCategory.name}</span></>}
          </div>
        </div>
        <Button variant="primary" size="sm" leftIcon={Plus} onClick={() => handleOpenModal(view === 'games' ? 'game' : view === 'categories' ? 'category' : 'package')}>Add</Button>
      </div>

      {view === 'categories' && <button onClick={() => { setView('games'); setSelectedGame(null); }} className="text-white text-sm flex items-center gap-1 mb-2"><ChevronLeft className="w-4 h-4" /> Back to Games</button>}
      {view === 'packages' && <button onClick={() => { setView('categories'); setSelectedCategory(null); }} className="text-white text-sm flex items-center gap-1 mb-2"><ChevronLeft className="w-4 h-4" /> Back to Categories</button>}

      {loading ? <p className="text-white text-center">Loading...</p> : (
        <>
          {view === 'games' && renderGrid(games, 'game')}
          {view === 'categories' && renderGrid(categories, 'category')}
          {view === 'packages' && renderGrid(packages, 'package')}
        </>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={`${editing ? 'Edit' : 'Add'} ${modalType}`}>
        <div className="space-y-4">
          <Input label="Name" value={modalType === 'game' ? gameForm.name : modalType === 'category' ? catForm.name : pkgForm.name} onChange={(e) => {
            if(modalType === 'game') setGameForm({...gameForm, name: e.target.value});
            else if(modalType === 'category') setCatForm({...catForm, name: e.target.value});
            else setPkgForm({...pkgForm, name: e.target.value});
          }} />
          
          <div>
            <label className="block text-sm text-gray-300 mb-1">Image</label>
            <div className="flex gap-2">
              <Input value={modalType === 'game' ? gameForm.image_url : modalType === 'category' ? catForm.image_url : pkgForm.image_url} onChange={(e) => {
                if(modalType === 'game') setGameForm({...gameForm, image_url: e.target.value});
                else if(modalType === 'category') setCatForm({...catForm, image_url: e.target.value});
                else setPkgForm({...pkgForm, image_url: e.target.value});
              }} placeholder="Image URL" />
              <Button variant="secondary" onClick={() => fileInputRef.current?.click()} loading={uploading} leftIcon={Upload}>Upload</Button>
            </div>
          </div>
          {modalType === 'package' && (
            <>
              <Input label="Amount" value={pkgForm.amount} onChange={(e) => setPkgForm({ ...pkgForm, amount: e.target.value })} />
              <Input label="Price (BDT)" type="number" value={pkgForm.price} onChange={(e) => setPkgForm({ ...pkgForm, price: e.target.value })} />
              
              <div>
                <label className="block text-sm text-gray-300 mb-1">Select Region</label>
                <select 
                  value={pkgForm.region} 
                  onChange={(e) => setPkgForm({ ...pkgForm, region: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-900 border border-gray-600 rounded-lg text-sm text-white outline-none"
                >
                  {(selectedGame?.regions || ['Global']).map(r => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </div>
            </>
          )}
          <input type="file" accept="image/*" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
          <div className="flex gap-3 mt-4">
            <Button variant="secondary" onClick={() => setModalOpen(false)} fullWidth>Cancel</Button>
            <Button variant="primary" onClick={handleSave} loading={saving} fullWidth>Save</Button>
          </div>
        </div>
      </Modal>
      {cropImageSrc && <ImageCropper imageSrc={cropImageSrc} onCropDone={handleCroppedImage} onCancel={() => setCropImageSrc(null)} />}
    </div>
  );
};
export default AdminGames;
