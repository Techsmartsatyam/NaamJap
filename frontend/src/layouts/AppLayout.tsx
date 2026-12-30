import { useEffect, useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import {
  BarChart3,
  BookOpen,
  Calendar,
  Compass,
  Flower2,
  HelpCircle,
  Home,
  MessageCircleHeart,
  Music,
  ShieldCheck,
  Sparkles,
  Target,
  User,
  Users,
  Wifi,
  WifiOff,
  Bell,
  BookMarked,
} from 'lucide-react';

const PRIMARY_NAV = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/jap', label: 'Naam Jap', icon: Flower2 },
  { to: '/granth', label: 'Granth', icon: BookOpen },
  { to: '/ai', label: 'Spiritual AI', icon: Sparkles },
  { to: '/profile', label: 'Profile', icon: User },
];

const MORE_NAV = [
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/sankalp', label: 'Sankalp', icon: Target },
  { to: '/journal', label: 'Journal', icon: BookMarked },
  { to: '/reminders', label: 'Reminders', icon: Bell },
  { to: '/audio', label: 'Audio', icon: Music },
  { to: '/panchang', label: 'Panchang', icon: Calendar },
  { to: '/groups', label: 'Collective Jap', icon: Users },
  { to: '/quiz', label: 'Spiritual Quiz', icon: HelpCircle },
  { to: '/search', label: 'Granth Search', icon: Compass },
  { to: '/admin', label: 'Admin', icon: ShieldCheck },
];

export function AppLayout() {
  const [online, setOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);

  useEffect(() => {
    const onOnline = () => setOnline(true);
    const onOffline = () => setOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#FFF8E7] text-[#392B25] flex flex-col md:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 bg-[#FFFDF7] border-r border-[#E8A34B]/30 px-4 py-5 overflow-y-auto">
        <div className="flex items-center gap-2.5 px-2 mb-6">
          <div className="w-9 h-9 rounded-full bg-[#D98BA0]/20 border border-[#D98BA0] flex items-center justify-center text-[#803D45]">
            <Flower2 className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-bold text-base text-[#803D45] leading-tight">Radha Naam</h1>
            <p className="text-[11px] text-[#392B25]/70">Demo v0.1 • Devotional</p>
          </div>
        </div>

        <nav className="space-y-1">
          {PRIMARY_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#803D45] text-[#FFF8E7]'
                      : 'text-[#392B25] hover:bg-[#D98BA0]/15'
                  }`
                }
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="mt-6 pt-4 border-t border-[#E8A34B]/25">
          <p className="px-3 mb-2 text-xs font-semibold uppercase tracking-wider text-[#803D45]/75">
            More Features
          </p>
          <nav className="space-y-1">
            {MORE_NAV.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2 rounded-xl text-sm transition-colors ${
                      isActive
                        ? 'bg-[#28665B] text-[#FFF8E7] font-medium'
                        : 'text-[#392B25]/85 hover:bg-[#E8A34B]/15'
                    }`
                  }
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </NavLink>
              );
            })}
          </nav>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 md:pl-64 flex flex-col min-h-screen pb-20 md:pb-6">
        <header className="sticky top-0 z-20 bg-[#FFF8E7]/95 backdrop-blur border-b border-[#E8A34B]/25 px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2 md:hidden">
            <Flower2 className="w-5 h-5 text-[#803D45]" />
            <span className="font-bold text-[#803D45]">Radha Naam</span>
          </div>
          <div className="hidden md:flex items-center gap-2 text-xs text-[#392B25]/70">
            <MessageCircleHeart className="w-4 h-4 text-[#D98BA0]" />
            <span>Digital Naam Jap & Spiritual Knowledge Platform (v0.1 Demo)</span>
          </div>
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
                online
                  ? 'bg-[#28665B]/15 text-[#28665B]'
                  : 'bg-[#803D45]/15 text-[#803D45]'
              }`}
            >
              {online ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
              {online ? 'Online' : 'Offline Mode'}
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-6 max-w-6xl w-full mx-auto">
          <Outlet />
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-[#FFFDF7] border-t border-[#E8A34B]/30 flex justify-around py-1.5 px-1">
        {PRIMARY_NAV.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg text-[11px] font-medium ${
                  isActive ? 'text-[#803D45]' : 'text-[#392B25]/70'
                }`
              }
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
}
