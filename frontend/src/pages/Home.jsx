import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL } from '../context/AuthContext';
import FoodCard from '../components/FoodCard';
import { Search, Loader2, Sparkles, AlertCircle, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Home() {
  const { user } = useAuth();
  const [meals, setMeals] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const searchDelay = setTimeout(() => {
      fetchMeals(searchQuery);
    }, 400);

    return () => clearTimeout(searchDelay);
  }, [searchQuery]);

  const fetchMeals = async (query = '') => {
    setLoading(true);
    setError(null);
    try {
      const url = `${API_BASE_URL}/meals/search?q=${encodeURIComponent(query)}`;
      
      const res = await fetch(url);
      if (!res.ok) throw new Error('Failed to load menu items. Please try again.');
      
      const data = await res.json();
      setMeals(data.meals || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Submit still lets users trigger the search immediately.
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchMeals(searchQuery);
  };

  return (
    <div className="pb-16">
      {/* Hero Header */}
      <section className="relative bg-gradient-to-br from-green-50 via-white to-green-100/50 py-16 sm:py-20 border-b border-green-100/30 overflow-hidden">
        <div className="absolute inset-0 bg-grid-pattern opacity-[0.03]"></div>
        
        {/* Abstract shapes for premium feel */}
        <div className="absolute top-1/4 -left-20 w-80 h-80 bg-green-200 rounded-full blur-3xl opacity-20"></div>
        <div className="absolute bottom-1/4 -right-20 w-80 h-80 bg-green-300 rounded-full blur-3xl opacity-20"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative text-center">
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex items-center justify-center gap-2 mb-4"
          >
            <span className="bg-green-100 text-green-600 text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wider flex items-center gap-1.5 shadow-sm shadow-green-100">
              <Sparkles className="h-3.5 w-3.5 fill-green-600/10" />
              Easy Food Discovery
            </span>
          </motion.div>

          <motion.h1 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-none mb-4"
          >
            {user ? `Halo, ${user.name}! ` : ''}Mau Makan Apa Hari Ini?
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-lg text-slate-500 max-w-xl mx-auto mb-8 font-normal"
          >
            Cari resep masakan terpopuler dari berbagai penjuru dunia dengan cita rasa orisinal dan instruksi yang lengkap.
          </motion.p>

          {/* Search Box */}
          <motion.form 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            onSubmit={handleSearchSubmit}
            className="max-w-xl mx-auto flex items-center bg-white p-2 rounded-2xl border border-slate-200/80 shadow-md focus-within:ring-2 focus-within:ring-green-500/20 focus-within:border-green-500 transition-all"
          >
            <div className="pl-3 text-slate-400">
              <Search className="h-5 w-5" />
            </div>
            <input 
              type="text" 
              placeholder="Cari makanan favoritmu... (e.g. Chicken, Beef, Rendang)" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-3 pr-2 py-2.5 text-sm text-slate-800 placeholder-slate-400 bg-transparent border-none focus:outline-none focus:ring-0"
            />
            <button 
              type="submit"
              className="bg-green-500 hover:bg-green-600 text-white text-sm font-semibold px-6 py-2.5 rounded-xl transition-colors shadow-md shadow-green-500/10"
            >
              Cari
            </button>
          </motion.form>
        </div>
      </section>

      {/* Main Listing Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 min-h-[400px] flex flex-col justify-start">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 flex-grow">
            <Loader2 className="h-10 w-10 text-green-500 animate-spin mb-4" />
            <p className="text-sm text-slate-400">Memuat menu lezat untukmu...</p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center text-center py-16 bg-red-50/50 rounded-3xl border border-red-100 max-w-lg mx-auto w-full">
            <AlertCircle className="h-10 w-10 text-red-500 mb-3" />
            <h3 className="font-bold text-red-800 mb-1">Gagal Memuat Data</h3>
            <p className="text-sm text-red-600 mb-4 px-6">{error}</p>
            <button
              onClick={() => fetchMeals(searchQuery)}
              className="flex items-center gap-1.5 bg-red-100 hover:bg-red-200 text-red-800 text-xs font-semibold px-4 py-2 rounded-xl transition-colors"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Coba Lagi
            </button>
          </div>
        ) : meals.length === 0 ? (
          <div className="text-center py-20 bg-slate-50 border border-dashed border-slate-200 rounded-3xl max-w-lg mx-auto w-full">
            <p className="text-slate-400 mb-2">Maaf, menu makanan tidak ditemukan.</p>
            <p className="text-xs text-slate-400">Silakan cari menggunakan kata kunci lain.</p>
          </div>
        ) : (
          <div>
            <div className="flex items-center justify-between mb-6">
              <span className="text-sm text-slate-500 font-medium">
                Menampilkan <span className="font-bold text-slate-800">{meals.length}</span> menu lezat
              </span>
            </div>
            
            <motion.div 
              layout
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
            >
              <AnimatePresence mode="popLayout">
                {meals.map((meal) => (
                  <FoodCard key={meal.idMeal} meal={meal} />
                ))}
              </AnimatePresence>
            </motion.div>
          </div>
        )}
      </section>
    </div>
  );
}
