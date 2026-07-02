import React, { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth, API_BASE_URL } from '../context/AuthContext';
import { Clock3, Loader2, ReceiptText, Save, ShoppingBag } from 'lucide-react';

const ORDER_STATUS_OPTIONS = ['Diproses', 'Disiapkan', 'Dikirim', 'Selesai', 'Dibatalkan'];
const PAYMENT_STATUS_OPTIONS = ['Belum Dibayar', 'Menunggu Konfirmasi', 'Sudah Dibayar'];

export default function TransactionHistory() {
  const { user, token, loading: authLoading } = useAuth();
  const [orders, setOrders] = useState([]);
  const [orderDrafts, setOrderDrafts] = useState({});
  const [loading, setLoading] = useState(true);
  const [updatingOrderId, setUpdatingOrderId] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const isAdmin = user?.role === 'admin';
  const canViewAllOrders = ['admin', 'restoran'].includes(user?.role);

  useEffect(() => {
    if (user && token) {
      fetchOrders();
    }
  }, [user, token]);

  const formatPrice = (value) => new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(value || 0);

  const formatDate = (value) => {
    if (!value) return '-';
    return new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(value));
  };

  const fetchOrders = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`${API_BASE_URL}/orders`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Gagal memuat riwayat transaksi.');
      setOrders(data.orders || []);
      setOrderDrafts((data.orders || []).reduce((drafts, order) => ({
        ...drafts,
        [order.id]: {
          status: order.status || 'Diproses',
          paymentStatus: order.paymentStatus || 'Belum Dibayar'
        }
      }), {}));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDraftChange = (orderId, field, value) => {
    setOrderDrafts((current) => ({
      ...current,
      [orderId]: {
        ...current[orderId],
        [field]: value
      }
    }));
  };

  const handleUpdateOrder = async (orderId) => {
    setUpdatingOrderId(orderId);
    setError('');
    setSuccess('');

    try {
      const response = await fetch(`${API_BASE_URL}/admin/orders/${orderId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(orderDrafts[orderId])
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Gagal memperbarui order.');

      setOrders((current) => current.map((order) => order.id === orderId ? data.order : order));
      setOrderDrafts((current) => ({
        ...current,
        [orderId]: {
          status: data.order.status,
          paymentStatus: data.order.paymentStatus
        }
      }));
      setSuccess(`Order ${orderId} berhasil diperbarui.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingOrderId('');
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-green-500" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login?redirect=/transactions" replace />;
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
        <div>
          <div className="inline-flex items-center gap-2 text-green-600 font-semibold text-sm mb-2">
            <ReceiptText className="h-5 w-5" />
            Transaksi
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900">
            {canViewAllOrders ? 'Order Masuk Customer' : 'Riwayat Transaksi'}
          </h1>
          <p className="text-sm text-slate-500 mt-2">
            {canViewAllOrders
              ? 'Semua pesanan dari customer akan tampil di sini.'
              : 'Pantau pesanan yang pernah kamu buat.'}
          </p>
        </div>
        <Link
          to="/"
          className="inline-flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 text-white font-bold px-5 py-3 rounded-2xl transition-colors"
        >
          <ShoppingBag className="h-5 w-5" />
          Belanja Lagi
        </Link>
      </div>

      {error && (
        <div className="mb-6 rounded-2xl bg-red-50 text-red-600 border border-red-100 px-4 py-3 text-sm font-semibold">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-6 rounded-2xl bg-green-50 text-green-700 border border-green-100 px-4 py-3 text-sm font-semibold">
          {success}
        </div>
      )}

      {loading ? (
        <div className="py-20 flex justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-green-500" />
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm py-16 px-6 text-center">
          <ReceiptText className="h-12 w-12 text-slate-300 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-slate-800 mb-2">
            {canViewAllOrders ? 'Belum ada order masuk' : 'Belum ada transaksi'}
          </h2>
          <p className="text-sm text-slate-400">
            {canViewAllOrders
              ? 'Order customer yang berhasil dibuat akan tampil di halaman ini.'
              : 'Pesanan yang sudah dibayar akan tampil di halaman ini.'}
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {orders.map((order) => (
            <article key={order.id} className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
              <div className="p-5 sm:p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <p className="text-xs text-slate-400 font-bold uppercase mb-1">Nomor Pesanan</p>
                  <h2 className="font-black text-slate-900">{order.id}</h2>
                  {canViewAllOrders && (
                    <p className="text-xs text-slate-500 mt-1">
                      Customer: <span className="font-bold text-slate-700">{order.userEmail}</span>
                    </p>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold bg-slate-100 text-slate-600 px-3 py-1.5 rounded-full">
                    <Clock3 className="h-3.5 w-3.5" />
                    {formatDate(order.createdAt)}
                  </span>
                  <span className="text-xs font-bold bg-green-100 text-green-600 px-3 py-1.5 rounded-full">
                    {order.status}
                  </span>
                  <span className={`text-xs font-bold px-3 py-1.5 rounded-full ${
                    order.paymentStatus === 'Sudah Dibayar'
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-amber-100 text-amber-700'
                  }`}>
                    {order.paymentStatus || 'Belum Dibayar'}
                  </span>
                </div>
              </div>

              <div className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-[1fr_260px] gap-6">
                <div className="space-y-3">
                  {(order.items || []).map((item) => (
                    <div key={`${order.id}-${item.idMeal}`} className="flex items-center gap-3">
                      <img
                        src={item.strMealThumb}
                        alt={item.strMeal}
                        className="h-14 w-14 rounded-2xl object-cover bg-slate-100 border border-slate-100"
                      />
                      <div className="min-w-0 flex-1">
                        <h3 className="text-sm font-bold text-slate-800 truncate">{item.strMeal}</h3>
                        <p className="text-xs text-slate-400">{item.quantity} x {formatPrice(item.price)}</p>
                      </div>
                      <p className="text-sm font-bold text-slate-800">{formatPrice(item.price * item.quantity)}</p>
                    </div>
                  ))}
                </div>

                <div className="rounded-2xl bg-slate-50 border border-slate-100 p-4 space-y-3 text-sm">
                  <div className="flex justify-between gap-4">
                    <span className="text-slate-500">Pembayaran</span>
                    <span className="font-bold text-slate-800 text-right">{order.paymentMethod}</span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-slate-500">Status Bayar</span>
                    <span className="font-bold text-slate-800 text-right">{order.paymentStatus || 'Belum Dibayar'}</span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-slate-500">Total</span>
                    <span className="font-black text-green-600">{formatPrice(order.total)}</span>
                  </div>
                  {isAdmin && (
                    <div className="pt-3 border-t border-slate-200 space-y-3">
                      <div>
                        <label className="block text-xs text-slate-400 font-bold uppercase mb-1.5">Perkembangan</label>
                        <select
                          value={orderDrafts[order.id]?.status || order.status || 'Diproses'}
                          onChange={(event) => handleDraftChange(order.id, 'status', event.target.value)}
                          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500"
                        >
                          {ORDER_STATUS_OPTIONS.map((status) => (
                            <option key={status} value={status}>{status}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs text-slate-400 font-bold uppercase mb-1.5">Pembayaran</label>
                        <select
                          value={orderDrafts[order.id]?.paymentStatus || order.paymentStatus || 'Belum Dibayar'}
                          onChange={(event) => handleDraftChange(order.id, 'paymentStatus', event.target.value)}
                          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500"
                        >
                          {PAYMENT_STATUS_OPTIONS.map((paymentStatus) => (
                            <option key={paymentStatus} value={paymentStatus}>{paymentStatus}</option>
                          ))}
                        </select>
                      </div>
                      <button
                        onClick={() => handleUpdateOrder(order.id)}
                        disabled={updatingOrderId === order.id}
                        className="w-full inline-flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 disabled:bg-green-400 text-white font-bold rounded-xl py-2.5 text-xs transition-colors"
                      >
                        {updatingOrderId === order.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Save className="h-4 w-4" />
                        )}
                        Simpan Status
                      </button>
                    </div>
                  )}
                  <div className="pt-3 border-t border-slate-200">
                    {canViewAllOrders && (
                      <div className="mb-3">
                        <p className="text-xs text-slate-400 font-bold uppercase mb-1">Penerima</p>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          {order.shippingDetails?.recipientName} | {order.shippingDetails?.phone}
                        </p>
                      </div>
                    )}
                    <p className="text-xs text-slate-400 font-bold uppercase mb-1">Alamat</p>
                    <p className="text-xs text-slate-600 leading-relaxed">{order.shippingDetails?.address}</p>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
