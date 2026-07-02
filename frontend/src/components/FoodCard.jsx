import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { ShoppingCart, Eye, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';

export default function FoodCard({ meal }) {
  const { addToCart } = useCart();
  
  // Format price helper
  const formatPrice = (val) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0
    }).format(val);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
      className="bg-white rounded-3xl overflow-hidden border border-slate-100 shadow-sm hover:shadow-xl hover:shadow-green-500/5 transition-all duration-300 group flex flex-col h-full"
    >
      {/* Image Banner */}
      <div className="relative pt-[70%] overflow-hidden bg-slate-100">
        <img 
          src={meal.strMealThumb} 
          alt={meal.strMeal} 
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-between p-4">
          <Link 
            to={`/detail/${meal.idMeal}`} 
            className="p-2.5 bg-white/95 text-slate-800 rounded-full hover:bg-green-500 hover:text-white transition-colors duration-200 shadow-lg"
            title="View Details"
          >
            <Eye className="h-4.5 w-4.5" />
          </Link>
        </div>

        {/* Category Badge */}
        {meal.strCategory && (
          <span className="absolute top-4 left-4 bg-white/95 backdrop-blur text-slate-700 text-xs font-semibold px-3 py-1 rounded-full shadow-sm">
            {meal.strCategory}
          </span>
        )}

        {/* Pricing Badge (deterministic or calculated in server) */}
        <span className="absolute top-4 right-4 bg-green-500 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-md shadow-green-500/20 flex items-center gap-1">
          <Sparkles className="h-3 w-3 fill-white/20" />
          {formatPrice(meal.price)}
        </span>
      </div>

      {/* Content */}
      <div className="p-5 flex flex-col flex-grow">
        <Link 
          to={`/detail/${meal.idMeal}`} 
          className="text-slate-800 hover:text-green-600 transition-colors mb-2"
        >
          <h3 className="font-semibold text-lg line-clamp-1 group-hover:text-green-500 transition-colors">
            {meal.strMeal}
          </h3>
        </Link>
        
        {meal.strArea && (
          <p className="text-xs text-slate-400 mb-4 flex items-center gap-1">
            Origin: <span className="font-medium text-slate-500">{meal.strArea}</span>
          </p>
        )}

        {/* Actions */}
        <div className="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
          <Link
            to={`/detail/${meal.idMeal}`}
            className="flex-1 text-center py-2.5 border border-slate-200 hover:border-slate-300 text-slate-600 hover:text-slate-800 text-sm font-medium rounded-2xl transition-colors duration-200"
          >
            Details
          </Link>
          <button
            onClick={() => addToCart(meal)}
            className="flex-1 bg-green-500 hover:bg-green-600 text-white py-2.5 px-3 text-sm font-semibold rounded-2xl transition-all shadow-sm hover:shadow-md hover:shadow-green-500/10 flex items-center justify-center gap-1.5"
          >
            <ShoppingCart className="h-4 w-4" />
            <span>Add</span>
          </button>
        </div>
      </div>
    </motion.div>
  );
}
