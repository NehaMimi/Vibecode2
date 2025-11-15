import React from 'react';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { Icons } from './icons';
import { FX_RATES, CURRENCY_SYMBOLS, FX_FEE_PERCENTAGE } from '../constants';

// Fix: Explicitly type InfoCard as a React.FC with a props interface for robust type checking.
interface InfoCardProps {
  title: string;
  children: React.ReactNode;
}

const InfoCard: React.FC<InfoCardProps> = ({ title, children }) => (
  <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md">
    <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">{title}</h2>
    <div className="text-gray-600 dark:text-gray-300 space-y-2">
      {children}
    </div>
  </div>
);

export const Settings = () => {
  const { isDarkMode, toggleDarkMode } = useData();
  const { logout } = useAuth();

  return (
    <div className="p-4 md:p-6 space-y-6">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Settings</h1>

      <div className="space-y-6 max-w-3xl">
        <InfoCard title="Account">
            <button
              onClick={logout}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-lg bg-red-100 dark:bg-red-900/50 text-red-600 dark:text-red-400 font-semibold hover:bg-red-200 dark:hover:bg-red-900 transition-colors"
            >
              <Icons.LogOut className="w-5 h-5" />
              Logout
            </button>
        </InfoCard>

        <InfoCard title="Dark Mode">
          <div className="flex items-center justify-between">
            <p>Toggle between light and dark themes.</p>
            <button
              onClick={toggleDarkMode}
              className="relative inline-flex items-center h-6 rounded-full w-11 transition-colors bg-gray-200 dark:bg-gray-700"
            >
              <span
                className={`${
                  isDarkMode ? 'translate-x-6' : 'translate-x-1'
                } inline-block w-4 h-4 transform bg-white rounded-full transition-transform`}
              />
            </button>
          </div>
        </InfoCard>

        <InfoCard title="Foreign Exchange (FX) Rates">
          <p>
            Foreign currency subscriptions are converted to INR for display using hardcoded rates.
            An estimated {FX_FEE_PERCENTAGE}% fee is included to simulate bank charges.
            These rates are for estimation purposes only.
          </p>
          <ul className="list-disc list-inside mt-2">
            {Object.entries(FX_RATES).map(([currency, rate]) =>
              currency !== 'INR' && (
                <li key={currency}>
                  1 {CURRENCY_SYMBOLS[currency as keyof typeof CURRENCY_SYMBOLS]} ≈ ₹{rate}
                </li>
              )
            )}
          </ul>
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">Last updated: September 2024</p>
        </InfoCard>
        
        <InfoCard title="Your Privacy Matters">
          <p>
            <strong>SubSentry is a 100% client-side application.</strong>
          </p>
          <p>
            All data you enter, including your login credentials, is stored exclusively in your browser's local storage on this device.
            It is never sent to any server. If you clear your browser data, all your data will be permanently deleted.
          </p>
        </InfoCard>

        <InfoCard title="About SubSentry">
          <p>Version 1.1.0 (MVP)</p>
          <p>Designed for privacy-conscious professionals in India.</p>
          <a href="https://github.com/google-gemini" target="_blank" rel="noopener noreferrer" className="text-brand-primary hover:underline">
            Visit our GitHub (Placeholder)
          </a>
        </InfoCard>

      </div>
    </div>
  );
};