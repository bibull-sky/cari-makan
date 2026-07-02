import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { API_BASE_URL } from '../context/AuthContext';
import { ArrowLeft, ShoppingCart, Loader2, Sparkles, Play, CheckCircle, Star } from 'lucide-react';
import { motion } from 'framer-motion';

export default function FoodDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, cart, updateQuantity } = useCart();
  
  const [meal, setMeal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Check if item is already in cart to show state
  const cartItem = cart.find(item => item.idMeal === id);

  useEffect(() => {
    const fetchMealDetail = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/meals/${id}`);
        if (!res.ok) throw new Error('Failed to load recipe details');
        const data = await res.json();
        setMeal(data.meal);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchMealDetail();
  }, [id]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[500px]">
        <Loader2 className="h-10 w-10 text-green-500 animate-spin mb-4" />
        <p className="text-sm text-slate-400">Memuat resep rahasia...</p>
      </div>
    );
  }

  if (error || !meal) {
    return (
      <div className="max-w-md mx-auto my-12 text-center p-8 bg-red-50 rounded-3xl border border-red-100">
        <h3 className="font-bold text-red-800 mb-2">Gagal Memuat Resep</h3>
        <p className="text-sm text-red-600 mb-6">{error || 'Resep tidak ditemukan.'}</p>
        <Link 
          to="/" 
          className="inline-flex items-center gap-1 text-sm font-semibold bg-green-500 hover:bg-green-600 text-white px-5 py-2.5 rounded-xl transition-colors shadow-sm"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Home
        </Link>
      </div>
    );
  }

  // Parse ingredients
  const ingredients = [];
  for (let i = 1; i <= 20; i++) {
    const ingredientName = meal[`strIngredient${i}`];
    const measure = meal[`strMeasure${i}`];
    if (ingredientName && ingredientName.trim() !== "") {
      ingredients.push({
        id: i,
        name: ingredientName,
        measure: measure ? measure.trim() : ''
      });
    }
  }

  const formatPrice = (val) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0
    }).format(val);
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="pb-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8"
    >
      {/* Back navigation */}
      <button 
        onClick={() => navigate(-1)} 
        className="flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-green-500 transition-colors mb-6 group"
      >
        <ArrowLeft className="h-4 w-4 group-hover:-translate-x-0.5 transition-transform" />
        Kembali
      </button>

      {/* Main Recipe Info */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-start">
        
        {/* Left: Beautiful Image Showcase */}
        <div className="space-y-6">
          <div className="relative pt-[75%] rounded-3xl overflow-hidden shadow-lg border border-slate-100 bg-slate-100">
            <img 
              src={meal.strMealThumb} 
              alt={meal.strMeal} 
              className="absolute inset-0 w-full h-full object-cover"
            />
            
            {meal.strYoutube && (
              <a 
                href={meal.strYoutube} 
                target="_blank" 
                rel="noopener noreferrer"
                className="absolute bottom-6 right-6 flex items-center gap-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold px-4 py-2.5 rounded-full shadow-lg transition-transform hover:scale-105"
              >
                <Play className="h-4 w-4 fill-white" />
                Nonton di YouTube
              </a>
            )}
          </div>

          {/* Pricing & Cart Action Box */}
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-6">
            <div>
              <p className="text-xs text-slate-400 font-medium mb-1">Harga Menu</p>
              <h3 className="text-2xl font-black text-slate-900 flex items-center gap-1.5">
                {formatPrice(meal.price)}
              </h3>
            </div>

            {cartItem ? (
              <div className="flex items-center gap-3 bg-green-50 px-4 py-2 rounded-2xl border border-green-100 w-full sm:w-auto justify-between">
                <button 
                  onClick={() => updateQuantity(meal.idMeal, cartItem.quantity - 1)}
                  className="w-8 h-8 flex items-center justify-center font-bold text-green-600 hover:bg-green-100 rounded-lg text-lg transition-colors"
                >
                  -
                </button>
                <span className="font-bold text-slate-800 text-sm w-8 text-center">{cartItem.quantity}</span>
                <button 
                  onClick={() => updateQuantity(meal.idMeal, cartItem.quantity + 1)}
                  className="w-8 h-8 flex items-center justify-center font-bold text-green-600 hover:bg-green-100 rounded-lg text-lg transition-colors"
                >
                  +
                </button>
              </div>
            ) : (
              <button 
                onClick={() => addToCart(meal)}
                className="w-full sm:w-auto bg-green-500 hover:bg-green-600 text-white font-bold py-3.5 px-8 rounded-2xl transition-all shadow-md shadow-green-500/10 flex items-center justify-center gap-2"
              >
                <ShoppingCart className="h-5 w-5" />
                Pesan Sekarang
              </button>
            )}
          </div>
        </div>

        {/* Right: Recipe details */}
        <div className="space-y-8">
          <div>
            <div className="flex flex-wrap gap-2 mb-3">
              <span className="bg-green-100 text-green-600 text-xs font-semibold px-3 py-1 rounded-full uppercase">
                {meal.strCategory}
              </span>
              <span className="bg-slate-100 text-slate-600 text-xs font-semibold px-3 py-1 rounded-full">
                {meal.strArea} Origin
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight mb-2">
              {meal.strMeal}
            </h1>
            <p className="text-sm text-slate-400">ID Makanan: {meal.idMeal}</p>
          </div>

          {/* Ingredients list */}
          <div>
            <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-500" />
              Bahan & Takaran
            </h3>
            
            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 text-xs uppercase font-bold">
                    <th className="px-6 py-3.5">Nama Bahan</th>
                    <th className="px-6 py-3.5">Takaran</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700 text-sm">
                  {ingredients.map((ing) => (
                    <tr key={ing.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-3.5 font-medium text-slate-800 capitalize">{ing.name}</td>
                      <td className="px-6 py-3.5 text-slate-500">{ing.measure}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Cooking Instructions */}
          <div>
            <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-green-500" />
              Langkah Pembuatan
            </h3>
            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm text-slate-600 leading-relaxed text-sm whitespace-pre-line space-y-4">
              {meal.strInstructions}
            </div>
          </div>

          {/* Customer Reviews Mock */}
          <div>
            <h3 className="text-lg font-bold text-slate-800 mb-4">Ulasan Pelanggan</h3>
            <div className="space-y-4">
              {[
                { name: 'Budi Santoso', rating: 5, comment: 'Cita rasa luar biasa! Instruksinya sangat mudah dipahami dan rasanya sangat otentik.' },
                { name: 'Siti Rahma', rating: 4, comment: 'Sangat direkomendasikan untuk kumpul keluarga. Bahannya gampang dicari.' }
              ].map((rev, idx) => (
                <div key={idx} className="bg-slate-50 p-4 rounded-2xl border border-slate-100 text-sm space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-slate-800">{rev.name}</span>
                    <div className="flex gap-0.5 text-amber-500">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className={`h-3.5 w-3.5 ${i < rev.rating ? 'fill-amber-500' : 'text-slate-300'}`} />
                      ))}
                    </div>
                  </div>
                  <p className="text-slate-500 leading-relaxed text-xs">{rev.comment}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </motion.div>
  );
}
