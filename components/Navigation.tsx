
import React from 'react';
import { Icons } from './icons';

type NavItemProps = {
  icon: React.ReactNode;
  label: string;
  isActive: boolean;
  onClick: () => void;
};

const MobileNavItem = ({ icon, label, isActive, onClick }: NavItemProps) => (
  <button
    onClick={onClick}
    className={`flex flex-col items-center justify-center w-full h-full transition-colors ${
      isActive ? 'text-brand-primary' : 'text-gray-500 hover:text-brand-primary'
    }`}
  >
    {icon}
    <span className="text-xs font-medium">{label}</span>
  </button>
);

const DesktopNavItem = ({ icon, label, isActive, onClick }: NavItemProps) => (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 px-4 py-2 rounded-md transition-colors ${
        isActive
          ? 'bg-indigo-100 text-brand-primary dark:bg-gray-700'
          : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
      }`}
    >
      {icon}
      <span className="font-semibold">{label}</span>
    </button>
  );

type NavigationProps = {
  activeView: 'dashboard' | 'settings';
  setActiveView: (view: 'dashboard' | 'settings') => void;
  onAdd: () => void;
};

export const Navigation = ({ activeView, setActiveView, onAdd }: NavigationProps) => {
  return (
    <>
      {/* Mobile Bottom Navigation */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 grid grid-cols-3 shadow-lg z-30">
        <MobileNavItem
          icon={<Icons.Dashboard className="w-6 h-6" />}
          label="Dashboard"
          isActive={activeView === 'dashboard'}
          onClick={() => setActiveView('dashboard')}
        />
        <div className="relative flex justify-center">
            <button
                onClick={onAdd}
                className="absolute -top-6 bg-brand-primary text-white w-14 h-14 rounded-full flex items-center justify-center shadow-lg hover:bg-indigo-700 transition-all transform hover:scale-110"
                aria-label="Add Subscription"
            >
                <Icons.Plus className="w-7 h-7" />
            </button>
        </div>
        <MobileNavItem
          icon={<Icons.Settings className="w-6 h-6" />}
          label="Settings"
          isActive={activeView === 'settings'}
          onClick={() => setActiveView('settings')}
        />
      </div>

      {/* Desktop Top Navigation */}
      <div className="hidden md:block w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 p-4 fixed h-full">
        <div className="flex items-center gap-2 mb-8">
            <span className="text-2xl" role="img" aria-label="money bag emoji">💰</span>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">SubSentry</h1>
        </div>
        <nav className="space-y-2">
            <DesktopNavItem
                icon={<Icons.Dashboard className="w-5 h-5" />}
                label="Dashboard"
                isActive={activeView === 'dashboard'}
                onClick={() => setActiveView('dashboard')}
            />
            <DesktopNavItem
                icon={<Icons.Settings className="w-5 h-5" />}
                label="Settings"
                isActive={activeView === 'settings'}
                onClick={() => setActiveView('settings')}
            />
        </nav>
      </div>
    </>
  );
};
