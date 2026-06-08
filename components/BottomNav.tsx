"use client";

import { Link, useLocation } from '@/lib/router';
import { Home, FileText, Archive, User } from 'lucide-react';

const navItems = [
  { path: '/', label: '홈', icon: Home },
  { path: '/request', label: '제작의뢰', icon: FileText },
  { path: '/history', label: '블라인드 이력', icon: Archive },
  { path: '/me', label: '내 정보', icon: User },
];

export function BottomNav() {
  const location = useLocation();
  const hiddenPrefixes = ['/admin', '/creator', '/eval', '/evaluate', '/kit/register', '/register-kit'];
  if (hiddenPrefixes.some(prefix => location.pathname.startsWith(prefix))) return null;

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50">
      <div className="max-w-md mx-auto flex">
        {navItems.map(({ path, label, icon: Icon }) => {
          const active =
            path === '/'
              ? location.pathname === '/'
              : location.pathname.startsWith(path);
          return (
            <Link
              key={path}
              to={path}
              className={`flex-1 flex flex-col items-center py-2.5 gap-0.5 transition-colors ${
                active ? 'text-black' : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              <Icon size={20} strokeWidth={active ? 2 : 1.5} />
              <span className="text-xs">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
