import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { ShoppingCart, LogOut, User, Menu, X, Compass, LayoutDashboard, ReceiptText } from 'lucide-react';

export default function Header() {
  const { user, logout } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="sticky top-0 z-50 glass-nav shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo and Brand */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center gap-2 text-xl font-extrabold tracking-tight text-green-600 transition hover:opacity-90">
              <div className="p-1.5 bg-green-100 rounded-xl text-green-600">
                <Compass className="h-6 w-6 stroke-[2.5]" />
              </div>
              <span className="font-sans">CariMakan</span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-6">
            <NavLink 
              to="/" 
              className={({ isActive }) => 
                `text-sm font-medium transition-colors hover:text-green-600 ${isActive ? 'text-green-600 font-semibold' : 'text-slate-600'}`
              }
            >
              Home
            </NavLink>
            
            <NavLink 
              to="/cart" 
              className={({ isActive }) => 
                `relative flex items-center gap-1.5 text-sm font-medium transition-colors hover:text-green-600 ${isActive ? 'text-green-600 font-semibold' : 'text-slate-600'}`
              }
            >
              <ShoppingCart className="h-5 w-5" />
              <span>Cart</span>
              {cartCount > 0 && (
                <span className="absolute -top-2.5 -right-2.5 bg-green-500 text-white text-[10px] font-bold h-5 w-5 rounded-full flex items-center justify-center animate-pulse">
                  {cartCount}
                </span>
              )}
            </NavLink>

            {user && (
              <NavLink
                to="/transactions"
                className={({ isActive }) =>
                  `flex items-center gap-1.5 text-sm font-medium transition-colors hover:text-green-600 ${isActive ? 'text-green-600 font-semibold' : 'text-slate-600'}`
                }
              >
                <ReceiptText className="h-5 w-5" />
                <span>{['admin', 'restoran'].includes(user.role) ? 'Order Masuk' : 'Riwayat'}</span>
              </NavLink>
            )}

            {user?.role === 'admin' && (
              <NavLink
                to="/admin/menu"
                className={({ isActive }) =>
                  `flex items-center gap-1.5 text-sm font-medium transition-colors hover:text-green-600 ${isActive ? 'text-green-600 font-semibold' : 'text-slate-600'}`
                }
              >
                <LayoutDashboard className="h-5 w-5" />
                <span>Admin Menu</span>
              </NavLink>
            )}

            {user ? (
              <div className="flex items-center gap-4 pl-4 border-l border-slate-200">
                <div className="flex items-center gap-2 text-slate-700">
                  <div className="h-8 w-8 rounded-full bg-green-100 flex items-center justify-center text-green-600 font-bold border border-green-200">
                    {user.name ? user.name.charAt(0).toUpperCase() : <User className="h-4 w-4" />}
                  </div>
                  <span className="text-sm font-medium">{user.name}</span>
                </div>
                <button 
                  onClick={handleLogout}
                  className="flex items-center gap-1 text-slate-500 hover:text-red-500 text-sm font-medium transition-colors"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3 pl-4 border-l border-slate-200">
                <Link 
                  to="/login" 
                  className="text-sm font-medium text-slate-600 hover:text-green-600 transition-colors"
                >
                  Sign In
                </Link>
                <Link 
                  to="/register" 
                  className="bg-green-500 hover:bg-green-600 text-white text-sm font-medium px-4 py-2 rounded-xl transition-all shadow-sm shadow-green-100 hover:shadow-green-200"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="flex items-center md:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="text-slate-600 hover:text-green-600 focus:outline-none p-1"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden glass-nav border-t border-slate-100 px-4 pt-2 pb-4 space-y-3 shadow-md animate-in fade-in slide-in-from-top-2 duration-200">
          <NavLink
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className={({ isActive }) => 
              `block px-3 py-2 rounded-xl text-base font-medium transition-colors ${isActive ? 'bg-green-50 text-green-600' : 'text-slate-600 hover:bg-slate-50'}`
            }
          >
            Home
          </NavLink>
          <NavLink
            to="/cart"
            onClick={() => setMobileMenuOpen(false)}
            className={({ isActive }) => 
              `flex items-center gap-2 px-3 py-2 rounded-xl text-base font-medium transition-colors ${isActive ? 'bg-green-50 text-green-600' : 'text-slate-600 hover:bg-slate-50'}`
            }
          >
            <ShoppingCart className="h-5 w-5" />
            <span>Cart</span>
            {cartCount > 0 && (
              <span className="bg-green-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full ml-auto">
                {cartCount}
              </span>
            )}
          </NavLink>

          {user && (
            <NavLink
              to="/transactions"
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) => 
                `flex items-center gap-2 px-3 py-2 rounded-xl text-base font-medium transition-colors ${isActive ? 'bg-green-50 text-green-600' : 'text-slate-600 hover:bg-slate-50'}`
              }
            >
              <ReceiptText className="h-5 w-5" />
              <span>{['admin', 'restoran'].includes(user.role) ? 'Order Masuk' : 'Riwayat Transaksi'}</span>
            </NavLink>
          )}

          {user?.role === 'admin' && (
            <NavLink
              to="/admin/menu"
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-2 px-3 py-2 rounded-xl text-base font-medium transition-colors ${isActive ? 'bg-green-50 text-green-600' : 'text-slate-600 hover:bg-slate-50'}`
              }
            >
              <LayoutDashboard className="h-5 w-5" />
              <span>Admin Menu</span>
            </NavLink>
          )}

          {user ? (
            <div className="pt-2 border-t border-slate-100 space-y-2">
              <div className="flex items-center gap-3 px-3 py-2">
                <div className="h-9 w-9 rounded-full bg-green-100 flex items-center justify-center text-green-600 font-bold border border-green-200">
                  {user.name ? user.name.charAt(0).toUpperCase() : <User className="h-5 w-5" />}
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-800">{user.name}</p>
                  <p className="text-xs text-slate-500">{user.email}</p>
                </div>
              </div>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleLogout();
                }}
                className="flex w-full items-center gap-2 px-3 py-2 rounded-xl text-base font-medium text-red-600 hover:bg-red-50 transition-colors"
              >
                <LogOut className="h-5 w-5" />
                <span>Logout</span>
              </button>
            </div>
          ) : (
            <div className="pt-2 border-t border-slate-100 flex flex-col gap-2 px-3">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center py-2 rounded-xl text-base font-medium text-slate-600 hover:bg-slate-50 transition-colors"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center py-2 bg-green-500 hover:bg-green-600 text-white rounded-xl text-base font-medium transition-colors shadow-sm"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
