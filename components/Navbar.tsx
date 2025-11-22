import React from 'react';
import { Home, Activity, Utensils, Bot, User } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

const Navbar: React.FC = () => {
  const location = useLocation();
  const isActive = (path: string) => location.pathname === path;

  const navItems = [
    { path: '/', icon: Home, label: 'Home' },
    { path: '/workouts', icon: Activity, label: 'Workouts' },
    { path: '/nutrition', icon: Utensils, label: 'Food' },
    { path: '/coach', icon: Bot, label: 'Coach' },
    { path: '/profile', icon: User, label: 'Me' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-surface border-t border-slate-700 pb-safe pt-2 px-4 z-50 md:static md:h-screen md:w-64 md:flex-col md:border-t-0 md:border-r md:justify-start md:pt-8">
      <div className="flex justify-between items-center md:flex-col md:space-y-8 md:items-start md:w-full">
        <div className="hidden md:block px-4 mb-4">
           <h1 className="text-2xl font-bold text-primary italic">Fitness Fusion</h1>
        </div>
        
        {navItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`flex flex-col md:flex-row md:px-6 md:py-3 md:w-full items-center justify-center md:justify-start space-y-1 md:space-y-0 md:space-x-4 transition-colors ${
              isActive(item.path) ? 'text-primary' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <item.icon size={24} strokeWidth={isActive(item.path) ? 2.5 : 2} />
            <span className="text-[10px] md:text-sm font-medium">{item.label}</span>
          </Link>
        ))}
      </div>
    </nav>
  );
};

export default Navbar;