import Link from 'next/link';
import { Phone, Mail, MapPin } from 'lucide-react';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          {/* About */}
          <div>
            <h3 className="text-white font-bold text-lg mb-4">中標津デリヘル情報について</h3>
            <p className="text-sm leading-relaxed mb-4">
              中標津エリアのデリヘル情報を掲載しています。人気ランキングや口コミレビューなど、充実した情報をお届けします。
            </p>
            <div className="flex items-center gap-2 text-sm">
              <MapPin size={16} className="text-pink-500" />
              <span>北海道標津郡中標津町</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-bold text-lg mb-4">クイックリンク</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/" className="hover:text-pink-400 transition-colors">
                  トップページ
                </Link>
              </li>
              <li>
                <Link href="/girls" className="hover:text-pink-400 transition-colors">
                  女の子一覧
                </Link>
              </li>
              <li>
                <Link href="/reviews" className="hover:text-pink-400 transition-colors">
                  口コミ・レビュー
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-pink-400 transition-colors">
                  管理画面
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="text-white font-bold text-lg mb-4">ご利用にあたって</h3>
            <ul className="space-y-2 text-sm">
              <li className="flex items-start gap-2">
                <span className="text-pink-500 mt-1">•</span>
                <span>18歳未満の方はご利用いただけません</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-pink-500 mt-1">•</span>
                <span>本サイトは情報提供を目的としています</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-pink-500 mt-1">•</span>
                <span>風営法を遵守してご利用ください</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-pink-500 mt-1">•</span>
                <span>口コミは個人の感想です</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 pt-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-sm">
            <p>&copy; {currentYear} 中標津デリヘル情報. All rights reserved.</p>
            <div className="flex gap-4">
              <Link href="/privacy" className="hover:text-pink-400 transition-colors">
                プライバシーポリシー
              </Link>
              <Link href="/terms" className="hover:text-pink-400 transition-colors">
                利用規約
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
