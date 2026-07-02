import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth, API_BASE_URL } from '../context/AuthContext';
import { Edit3, Loader2, Plus, Save, Trash2, ShieldCheck, Image as ImageIcon, X } from 'lucide-react';

const initialForm = {
  name: '',
  category: '',
  area: '',
  price: '',
  imageUrl: '',
  description: ''
};

export default function AdminMenu() {
  const { user, token, loading: authLoading } = useAuth();
  const [menus, setMenus] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [editingMenuId, setEditingMenuId] = useState(null);

  const isAdmin = user?.role === 'admin';

  useEffect(() => {
    if (isAdmin && token) {
      fetchMenus();
    }
  }, [isAdmin, token]);

  const formatPrice = (value) => new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(value || 0);

  const fetchMenus = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`${API_BASE_URL}/admin/menus`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Gagal memuat menu admin.');
      setMenus(data.menus || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const resetForm = () => {
    setForm(initialForm);
    setEditingMenuId(null);
  };

  const handleEditClick = (menu) => {
    setError('');
    setSuccess('');
    setEditingMenuId(menu.idMeal);
    setForm({
      name: menu.strMeal || '',
      category: menu.strCategory || '',
      area: menu.strArea || '',
      price: menu.price ? String(menu.price) : '',
      imageUrl: menu.strMealThumb || '',
      description: menu.strInstructions || ''
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const url = editingMenuId
        ? `${API_BASE_URL}/admin/menus/${editingMenuId}`
        : `${API_BASE_URL}/admin/menus`;
      const response = await fetch(url, {
        method: editingMenuId ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(form)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Gagal menyimpan menu.');

      setMenus((current) => editingMenuId
        ? current.map((menu) => menu.idMeal === editingMenuId ? data.menu : menu)
        : [data.menu, ...current]);
      resetForm();
      setSuccess(editingMenuId
        ? 'Menu berhasil diperbarui.'
        : 'Menu berhasil ditambahkan dan sudah tampil di Home.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (idMeal) => {
    setError('');
    setSuccess('');
    try {
      const response = await fetch(`${API_BASE_URL}/admin/menus/${idMeal}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Gagal menghapus menu.');

      setMenus((current) => current.filter((menu) => menu.idMeal !== idMeal));
      if (editingMenuId === idMeal) {
        resetForm();
      }
      setSuccess('Menu berhasil dihapus.');
    } catch (err) {
      setError(err.message);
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
    return <Navigate to="/login?redirect=/admin/menu" replace />;
  }

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col gap-2 mb-8">
        <div className="inline-flex items-center gap-2 text-green-600 font-semibold text-sm">
          <ShieldCheck className="h-5 w-5" />
          Admin Panel
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900">Kelola Menu Makanan</h1>
      </div>

      {(error || success) && (
        <div className={`mb-6 rounded-2xl px-4 py-3 text-sm font-semibold border ${
          error
            ? 'bg-red-50 text-red-600 border-red-100'
            : 'bg-green-50 text-green-700 border-green-100'
        }`}>
          {error || success}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-8 items-start">
        <form onSubmit={handleSubmit} className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 space-y-5">
          <div>
            <h2 className="font-bold text-slate-900 mb-1">
              {editingMenuId ? 'Edit Menu Makanan' : 'Tambah Menu Baru'}
            </h2>
            <p className="text-sm text-slate-500">
              {editingMenuId
                ? 'Ubah data menu lalu simpan perubahannya.'
                : 'Menu akan langsung muncul di halaman Home.'}
            </p>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-400 uppercase">Nama Menu</label>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500"
              placeholder="Contoh: Nasi Goreng Spesial"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase">Kategori</label>
              <input
                name="category"
                value={form.category}
                onChange={handleChange}
                className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500"
                placeholder="Seafood"
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase">Harga</label>
              <input
                name="price"
                type="number"
                min="1"
                value={form.price}
                onChange={handleChange}
                className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500"
                placeholder="25000"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-400 uppercase">Asal Menu</label>
            <input
              name="area"
              value={form.area}
              onChange={handleChange}
              className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500"
              placeholder="Indonesia"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-400 uppercase">URL Gambar</label>
            <input
              name="imageUrl"
              value={form.imageUrl}
              onChange={handleChange}
              className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500"
              placeholder="https://..."
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-400 uppercase">Deskripsi</label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              rows="4"
              className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 resize-none"
              placeholder="Tuliskan deskripsi singkat menu."
            />
          </div>

          <div className="space-y-3">
            <button
              type="submit"
              disabled={saving}
              className="w-full bg-green-500 hover:bg-green-600 disabled:bg-green-400 text-white font-bold rounded-2xl py-3 flex items-center justify-center gap-2 transition-colors"
            >
              {saving ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : editingMenuId ? (
                <Save className="h-5 w-5" />
              ) : (
                <Plus className="h-5 w-5" />
              )}
              {editingMenuId ? 'Simpan Perubahan' : 'Tambah Menu'}
            </button>

            {editingMenuId && (
              <button
                type="button"
                onClick={resetForm}
                className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-2xl py-3 flex items-center justify-center gap-2 transition-colors"
              >
                <X className="h-5 w-5" />
                Batal Edit
              </button>
            )}
          </div>
        </form>

        <section className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex items-center justify-between gap-4">
            <div>
              <h2 className="font-bold text-slate-900">Daftar Menu Admin</h2>
              <p className="text-sm text-slate-500">{menus.length} menu lokal tersimpan</p>
            </div>
          </div>

          {loading ? (
            <div className="py-20 flex justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-green-500" />
            </div>
          ) : menus.length === 0 ? (
            <div className="py-20 text-center px-6">
              <ImageIcon className="h-10 w-10 text-slate-300 mx-auto mb-3" />
              <p className="font-semibold text-slate-700">Belum ada menu lokal.</p>
              <p className="text-sm text-slate-400 mt-1">Tambahkan menu pertama dari form di samping.</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {menus.map((menu) => (
                <div key={menu.idMeal} className="p-5 flex flex-col sm:flex-row gap-4 sm:items-center">
                  <img
                    src={menu.strMealThumb}
                    alt={menu.strMeal}
                    className="h-24 w-full sm:w-28 rounded-2xl object-cover bg-slate-100"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <h3 className="font-bold text-slate-900">{menu.strMeal}</h3>
                      <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-green-100 text-green-600">
                        {menu.strCategory}
                      </span>
                    </div>
                    <p className="text-sm text-slate-500 line-clamp-2">{menu.strInstructions}</p>
                    <p className="text-sm font-black text-slate-900 mt-2">{formatPrice(menu.price)}</p>
                  </div>
                  <div className="sm:self-center flex flex-col sm:flex-row gap-2">
                    <button
                      onClick={() => handleEditClick(menu)}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-green-50 hover:bg-green-100 text-green-700 text-sm font-bold transition-colors"
                    >
                      <Edit3 className="h-4 w-4" />
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(menu.idMeal)}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-red-50 hover:bg-red-100 text-red-600 text-sm font-bold transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                      Hapus
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
