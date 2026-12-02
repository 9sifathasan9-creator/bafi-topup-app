import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { supabase } from '../../supabaseClient';
import StepIndicator from '../../components/common/StepIndicator';
import { useGames } from '../../hooks/useGames';

const CategoryPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { games } = useGames(); 
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const currentGame = games?.find(g => g.id === id);

  useEffect(() => {
    const fetchCategories = async () => {
      setLoading(true);
      const { data, error } = await supabase.from('game_categories').select('*').eq('game_id', id);
      if (!error && data) setCategories(data);
      setLoading(false);
    };
    if (id) fetchCategories();
  }, [id]);

  return (
    <div className="min-h-screen px-4 py-6 bg-[#f3f4f6] dark:bg-gray-900">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-5">
          <button onClick={() => navigate('/games')} className="text-slate-700 dark:text-white/80 hover:text-purple-600 text-sm inline-flex items-center gap-2 font-medium">
            <ArrowLeft className="w-4 h-4" /> Back
          </button>
          <StepIndicator currentStep={2} />
        </div>

        <h1 className="text-2xl font-black text-slate-800 dark:text-white mb-1">
          {currentGame?.name || 'Game'} Topup
        </h1>
        <p className="text-sm text-slate-500 mb-6">Step 2: Choose Category</p>

        {loading ? (
          <p className="text-center text-gray-500 py-10">Loading categories...</p>
        ) : categories.length === 0 ? (
          <div className="text-center py-10 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
            <p className="text-gray-500 mb-2">No categories found for this game.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {categories.map((cat) => (
              <div key={cat.id} onClick={() => navigate(`/games/${id}/category/${cat.id}`)} className="block group cursor-pointer">
                <div className="relative aspect-[3/4] rounded-2xl overflow-hidden border border-white/10 shadow-lg bg-gray-900">
                  
                  {cat.image_url ? (
                    <img src={cat.image_url} alt={cat.name} className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                  ) : (
                    <div className="absolute inset-0 bg-gradient-to-br from-purple-900/60 to-gray-900 flex items-center justify-center">
                      <span className="text-6xl opacity-50">{cat.icon || '📦'}</span>
                    </div>
                  )}

                  <div className="absolute inset-0 bg-gradient-to-t from-[#0f0f17] via-[#0f0f17]/40 to-transparent"></div>

                  <span className="absolute top-2 left-2 px-2 py-0.5 bg-black/50 backdrop-blur-md text-[10px] font-bold text-white rounded-md uppercase tracking-wider z-10">
                    {cat.description || 'Category'}
                  </span>

                  <div className="absolute bottom-0 left-0 right-0 p-3 z-10">
                    <h3 className="text-lg font-bold text-white leading-tight truncate">{cat.name}</h3>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CategoryPage;
