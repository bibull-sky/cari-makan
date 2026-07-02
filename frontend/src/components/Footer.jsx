import React from 'react';
import { Compass, Mail, Phone, MapPin, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-400 mt-auto border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Info */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2 text-white font-extrabold text-xl">
              <div className="p-1.5 bg-green-500 rounded-xl text-white">
                <Compass className="h-6 w-6 stroke-[2.5]" />
              </div>
              <span>CariMakan</span>
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed">
              Discover the best recipes, culinary masterpieces, and organize your weekly meals seamlessly in one platform.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">Explore</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/" className="hover:text-white transition-colors">Home Page</Link>
              </li>
              <li>
                <Link to="/cart" className="hover:text-white transition-colors">Shopping Cart</Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-white transition-colors">Login Account</Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-white transition-colors">Create Account</Link>
              </li>
            </ul>
          </div>

          {/* Popular Searches */}
          <div>
            <h3 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">Categories</h3>
            <div className="flex flex-wrap gap-2">
              {['Chicken', 'Beef', 'Seafood', 'Dessert', 'Vegetarian', 'Pasta'].map((cat) => (
                <span 
                  key={cat} 
                  className="text-xs px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg cursor-pointer transition-colors"
                >
                  {cat}
                </span>
              ))}
            </div>
          </div>

          {/* Contact Details */}
          <div>
            <h3 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">Support</h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-center gap-2.5">
                <MapPin className="h-4 w-4 text-green-500 shrink-0" />
                <span>Jl. Raya Kampus, Surabaya, Indonesia</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-green-500 shrink-0" />
                <span>+62 (31) 555-0199</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-green-500 shrink-0" />
                <span>support@carimakan.com</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between text-xs gap-4">
          <p>© {new Date().getFullYear()} CariMakan. All rights reserved.</p>
          <p className="flex items-center gap-1">
            Made with <Heart className="h-3 w-3 text-red-500 fill-red-500 animate-pulse" /> by Antigravity & the User.
          </p>
        </div>
      </div>
    </footer>
  );
}
