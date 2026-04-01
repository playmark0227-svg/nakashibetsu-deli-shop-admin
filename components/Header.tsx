'use client';

import Link from 'next/link';
import { Phone, Menu, X, Heart, User } from 'lucide-react';
import { useState } from 'react';

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="bg-gradient-to-r from-pink-600 via-pink-500 to-purple-600 text-white shadow-lg sticky top-0 z-50">
      <div className="container mx-auto px-4">
        {/* Top Bar */}
        <div className="flex items-center justify-between py-3 border-b border-pink-400/30">
          <Link href="/" className="text-2xl md:text-3xl font-bold hover:opacity-80 transition-opacity">
            <span className="bg-white text-pink-600 px-3 py-1 rounded-lg">中標津</span>
            <span className="ml-2">デリヘル情報</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-6">
            <Link href="/" className="hover:text-pink-200 transition-colors font-medium">
              トップ
            </Link>
            <Link href="/girls" className="hover:text-pink-200 transition-colors font-medium">
              女の子一覧
            </Link>
            <Link href="/shops" className="hover:text-pink-200 transition-colors font-medium">
              店舗一覧
            </Link>
            <Link href="/reviews" className="hover:text-pink-200 transition-colors font-medium">
              口コミ
            </Link>
            <Link href="/admin" className="hover:text-pink-200 transition-colors font-medium flex items-center gap-1">
              <User size={18} />
              管理画面
            </Link>
          </nav>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden p-2 hover:bg-pink-500 rounded-lg transition-colors"
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <nav className="md:hidden py-4 space-y-3 border-t border-pink-400/30">
            <Link
              href="/"
              className="block py-2 hover:text-pink-200 transition-colors font-medium"
              onClick={() => setIsMenuOpen(false)}
            >
              トップ
            </Link>
            <Link
              href="/girls"
              className="block py-2 hover:text-pink-200 transition-colors font-medium"
              onClick={() => setIsMenuOpen(false)}
            >
              女の子一覧
            </Link>
            <Link
              href="/shops"
              className="block py-2 hover:text-pink-200 transition-colors font-medium"
              onClick={() => setIsMenuOpen(false)}
            >
              店舗一覧
            </Link>
            <Link
              href="/reviews"
              className="block py-2 hover:text-pink-200 transition-colors font-medium"
              onClick={() => setIsMenuOpen(false)}
            >
              口コミ
            </Link>
            <Link
              href="/admin"
              className="block py-2 hover:text-pink-200 transition-colors font-medium"
              onClick={() => setIsMenuOpen(false)}
            >
              管理画面
            </Link>
          </nav>
        )}
      </div>
    </header>
  );
}
