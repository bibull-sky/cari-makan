import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { Trash2, ArrowRight, ArrowLeft, ShoppingBag } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Cart() {
  const { cart, removeFromCart, updateQuantity, cartTotal } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const formatPrice = (val) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0
    }).format(val);
  };

  const deliveryCost = cart.length > 0 ? 12000 : 0;
  const grandTotal = cartTotal + deliveryCost;

  const handleCheckoutClick = () => {
    if (!user) {
      navigate('/login?redirect=/payment');
    } else {
      navigate('/payment');
    }
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-xl mx-auto text-center py-20 px-4">
        <div className="inline-flex p-5 bg-green-50 text-green-500 rounded-full mb-6">
          <ShoppingBag className="h-12 w-12" />
        </div>
        <h2 className="text-2xl font-bold text-slate-800 mb-2">Keranjang Belanja Kosong</h2>
        <p className="text-sm text-slate-400 mb-8 max-w-sm mx-auto">
          Kamu belum menambahkan makanan apapun ke keranjang belanjamu. Jelajahi menu kami sekarang!
        </p>
        <Link 
          to="/" 
          className="inline-flex items-center gap-1.5 bg-green-500 hover:bg-green-600 text-white font-semibold px-6 py-3 rounded-2xl transition-all shadow-md shadow-green-500/10"
        >
          <ArrowLeft className="h-4 w-4" />
          Lihat Menu Makanan
        </Link>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10"
    >
      <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-8">Keranjang Belanja</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Left: Cart Items List */}
        <div className="lg:col-span-2 space-y-4">
          {cart.map((item) => (
            <div 
              key={item.idMeal} 
              className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm flex flex-col sm:flex-row items-center gap-4 transition-all hover:border-slate-200"
            >
              {/* Product Image */}
              <img 
                src={item.strMealThumb} 
                alt={item.strMeal} 
                className="w-20 h-20 object-cover rounded-2xl shrink-0"
              />
              
              {/* Title & Details */}
              <div className="flex-grow text-center sm:text-left min-w-0">
                <Link to={`/detail/${item.idMeal}`} className="hover:text-green-500 transition-colors">
                  <h3 className="font-semibold text-slate-800 text-base line-clamp-1">{item.strMeal}</h3>
                </Link>
                <p className="text-xs text-slate-400 mt-0.5">{item.strCategory || 'Food'}</p>
                <p className="text-sm font-bold text-green-500 mt-1">{formatPrice(item.price)}</p>
              </div>

              {/* Quantity Controls & Delete */}
              <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
                <div className="flex items-center gap-3 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-100">
                  <button 
                    onClick={() => updateQuantity(item.idMeal, item.quantity - 1)}
                    className="w-6 h-6 flex items-center justify-center font-bold text-slate-500 hover:text-slate-800 transition-colors"
                  >
                    -
                  </button>
                  <span className="font-bold text-slate-800 text-xs w-6 text-center">{item.quantity}</span>
                  <button 
                    onClick={() => updateQuantity(item.idMeal, item.quantity + 1)}
                    className="w-6 h-6 flex items-center justify-center font-bold text-slate-500 hover:text-slate-800 transition-colors"
                  >
                    +
                  </button>
                </div>

                <div className="flex items-center gap-4">
                  <span className="font-bold text-slate-800 text-sm hidden sm:inline w-24 text-right">
                    {formatPrice(item.price * item.quantity)}
                  </span>
                  <button 
                    onClick={() => removeFromCart(item.idMeal)}
                    className="p-2 text-slate-400 hover:text-red-500 transition-colors rounded-xl hover:bg-red-50 shrink-0"
                    title="Remove item"
                  >
                    <Trash2 className="h-5 w-5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Right: Order Summary card */}
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-6">
          <h2 className="text-lg font-bold text-slate-800 border-b border-slate-100 pb-3">Ringkasan Pesanan</h2>
          
          <div className="space-y-3.5 text-sm">
            <div className="flex justify-between text-slate-500">
              <span>Subtotal Menu</span>
              <span className="font-semibold text-slate-800">{formatPrice(cartTotal)}</span>
            </div>
            <div className="flex justify-between text-slate-500">
              <span>Biaya Ongkir (Mock)</span>
              <span className="font-semibold text-slate-800">{formatPrice(deliveryCost)}</span>
            </div>
            <div className="border-t border-slate-100 pt-3 flex justify-between text-base font-extrabold text-slate-900">
              <span>Total Tagihan</span>
              <span className="text-green-600">{formatPrice(grandTotal)}</span>
            </div>
          </div>

          <button 
            onClick={handleCheckoutClick}
            className="w-full bg-green-500 hover:bg-green-600 text-white font-bold py-3.5 rounded-2xl transition-all shadow-md shadow-green-500/10 flex items-center justify-center gap-2"
          >
            <span>Lanjut ke Pembayaran</span>
            <ArrowRight className="h-4 w-4" />
          </button>

          <p className="text-[11px] text-slate-400 text-center leading-relaxed">
            Dengan melanjutkan transaksi, Anda menyetujui ketentuan pemesanan dan pengantaran CariMakan.
          </p>
        </div>
      </div>
    </motion.div>
  );
}
