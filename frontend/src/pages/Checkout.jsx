import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth, API_BASE_URL } from '../context/AuthContext';
import { ArrowLeft, CheckCircle, CreditCard, Loader2, Sparkles, ShoppingBag } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Checkout() {
  const { cart, cartTotal, clearCart } = useCart();
  const { token, user } = useAuth();
  const navigate = useNavigate();

  // Form states
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('E-Wallet');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successOrder, setSuccessOrder] = useState(null);

  const formatPrice = (val) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0
    }).format(val);
  };

  const deliveryCost = 12000;
  const grandTotal = cartTotal + deliveryCost;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!address || !phone) {
      setError('Harap isi alamat lengkap dan nomor telepon Anda.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const orderPayload = {
        items: cart.map(item => ({
          idMeal: item.idMeal,
          strMeal: item.strMeal,
          strMealThumb: item.strMealThumb,
          quantity: item.quantity,
          price: item.price
        })),
        shippingDetails: {
          address,
          phone,
          recipientName: user.name
        },
        paymentMethod,
        total: grandTotal
      };

      const res = await fetch(`${API_BASE_URL}/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(orderPayload)
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Gagal mengirim pesanan');

      setSuccessOrder(data.order);
      clearCart();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="max-w-md mx-auto text-center py-20 px-4">
        <h2 className="text-xl font-bold mb-4">Silakan masuk untuk melanjutkan pembayaran</h2>
        <Link to="/login?redirect=/payment" className="text-green-500 font-semibold hover:underline">
          Masuk ke Akun
        </Link>
      </div>
    );
  }

  // If checkout is successful
  if (successOrder) {
    return (
      <div className="max-w-xl mx-auto text-center py-16 px-4">
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 100 }}
          className="inline-flex p-5 bg-green-50 text-green-500 rounded-full mb-6 border border-green-100"
        >
          <CheckCircle className="h-14 w-14" />
        </motion.div>
        
        <h2 className="text-3xl font-extrabold text-slate-900 mb-2">Pemesanan Berhasil!</h2>
        <p className="text-sm text-slate-500 mb-6 max-w-sm mx-auto">
          Terima kasih telah berbelanja di CariMakan. Pesananmu sedang disiapkan.
        </p>

        {/* Order Details summary box */}
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm text-left mb-8 space-y-3.5">
          <div className="flex justify-between border-b border-slate-100 pb-3 text-sm">
            <span className="text-slate-400">Nomor Pesanan</span>
            <span className="font-bold text-slate-800">{successOrder.id}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-slate-400">Total Pembayaran</span>
            <span className="font-bold text-slate-800">{formatPrice(successOrder.total)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-slate-400">Metode Pembayaran</span>
            <span className="font-semibold text-slate-800">{successOrder.paymentMethod}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-slate-400">Alamat Pengiriman</span>
            <span className="font-medium text-slate-700 text-right truncate max-w-[200px]" title={successOrder.shippingDetails.address}>
              {successOrder.shippingDetails.address}
            </span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link 
            to="/transactions" 
            className="bg-green-500 hover:bg-green-600 text-white font-bold px-6 py-3 rounded-2xl transition-colors shadow-sm"
          >
            Lihat Riwayat Transaksi
          </Link>
          <Link 
            to="/" 
            className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 font-bold px-6 py-3 rounded-2xl transition-colors shadow-sm"
          >
            Kembali Belanja
          </Link>
        </div>
      </div>
    );
  }

  // Redirect to home/cart if cart is empty and not completed
  if (cart.length === 0) {
    return (
      <div className="max-w-md mx-auto text-center py-20 px-4">
        <h2 className="text-xl font-bold mb-4">Tidak ada item untuk di-checkout</h2>
        <Link to="/" className="text-green-500 font-semibold hover:underline">
          Kembali ke Home
        </Link>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10"
    >
      <Link 
        to="/cart" 
        className="flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-green-500 transition-colors mb-6"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Keranjang
      </Link>

      <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-8">Pembayaran</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Left: Shipping & Payment Form */}
        <div className="lg:col-span-2 bg-white p-6 sm:p-8 rounded-3xl border border-slate-100 shadow-sm">
          <h2 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2 border-b border-slate-100 pb-3">
            <Sparkles className="h-5 w-5 text-green-500" />
            Informasi Pengiriman
          </h2>

          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="bg-red-50 text-red-600 p-4 rounded-xl border border-red-100 text-sm">
                {error}
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Nama Penerima</label>
              <input 
                type="text" 
                value={user?.name || ''} 
                disabled 
                className="w-full bg-slate-50 border border-slate-200/80 rounded-xl px-4 py-3 text-sm text-slate-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Nomor Telepon</label>
              <input 
                type="tel" 
                placeholder="Contoh: 081234567890" 
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full border border-slate-200/80 rounded-xl px-4 py-3 text-sm text-slate-800 placeholder-slate-400 focus:ring-2 focus:ring-green-500/20 focus:border-green-500 focus:outline-none transition-all"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Alamat Lengkap</label>
              <textarea 
                rows="3" 
                placeholder="Tulis alamat pengiriman lengkap Anda (jalan, nomor rumah, RT/RW, kota)" 
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full border border-slate-200/80 rounded-xl px-4 py-3 text-sm text-slate-800 placeholder-slate-400 focus:ring-2 focus:ring-green-500/20 focus:border-green-500 focus:outline-none transition-all resize-none"
                required
              ></textarea>
            </div>

            {/* Payment Options */}
            <div className="pt-4 border-t border-slate-100">
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-1.5">
                <CreditCard className="h-4 w-4" />
                Metode Pembayaran
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {['E-Wallet', 'Transfer Bank', 'Bayar di Tempat (COD)'].map((method) => (
                  <label 
                    key={method} 
                    className={`flex items-center gap-3 p-4 border rounded-2xl cursor-pointer transition-all ${
                      paymentMethod === method 
                        ? 'border-green-500 bg-green-50/30 ring-1 ring-green-500' 
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <input 
                      type="radio" 
                      name="payment" 
                      value={method} 
                      checked={paymentMethod === method}
                      onChange={() => setPaymentMethod(method)}
                      className="text-green-500 focus:ring-green-500 border-slate-300"
                    />
                    <span className="text-sm font-semibold text-slate-800">{method}</span>
                  </label>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-green-500 hover:bg-green-600 disabled:bg-green-400 text-white font-bold py-3.5 rounded-2xl transition-all shadow-md shadow-green-500/10 flex items-center justify-center gap-2 mt-8"
            >
              {loading ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  <span>Memproses Pesanan...</span>
                </>
              ) : (
                <>
                  <span>Bayar Sekarang ({formatPrice(grandTotal)})</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Right: Items sidebar summary */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
            <h2 className="text-base font-bold text-slate-800 border-b border-slate-100 pb-3 flex items-center gap-2">
              <ShoppingBag className="h-4.5 w-4.5 text-green-500" />
              Detail Pesanan
            </h2>

            <div className="divide-y divide-slate-100 max-h-60 overflow-y-auto pr-1">
              {cart.map((item) => (
                <div key={item.idMeal} className="py-3.5 flex items-center gap-3 first:pt-0 last:pb-0">
                  <img src={item.strMealThumb} alt={item.strMeal} className="w-12 h-12 object-cover rounded-xl shrink-0 border border-slate-100" />
                  <div className="min-w-0 flex-grow">
                    <h4 className="text-xs font-semibold text-slate-800 truncate">{item.strMeal}</h4>
                    <p className="text-[10px] text-slate-400 mt-0.5">{item.quantity} x {formatPrice(item.price)}</p>
                  </div>
                  <span className="text-xs font-bold text-slate-700 shrink-0">{formatPrice(item.price * item.quantity)}</span>
                </div>
              ))}
            </div>

            <div className="border-t border-slate-100 pt-4 space-y-3.5 text-xs">
              <div className="flex justify-between text-slate-500">
                <span>Subtotal Menu</span>
                <span className="font-semibold text-slate-700">{formatPrice(cartTotal)}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Biaya Ongkir</span>
                <span className="font-semibold text-slate-700">{formatPrice(deliveryCost)}</span>
              </div>
              <div className="border-t border-slate-100 pt-3 flex justify-between text-sm font-black text-slate-900">
                <span>Total Bayar</span>
                <span className="text-green-600">{formatPrice(grandTotal)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
