import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Icons } from './icons';

export const Auth: React.FC = () => {
  const { login, signup, error, userExists } = useAuth();
  const [isLoginView, setIsLoginView] = useState(userExists);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    setIsLoginView(userExists);
  }, [userExists]);

  useEffect(() => {
    setLocalError(error);
  }, [error]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    if (!email || !password) {
      setLocalError("Email and password are required.");
      return;
    }
    if (isLoginView) {
      login({ email, password });
    } else {
      signup({ email, password });
    }
  };

  const title = isLoginView ? "Welcome Back" : "Create Your Account";
  const subtitle = isLoginView ? "Sign in to manage your subscriptions" : "One-time setup for your private tracker";
  const buttonText = isLoginView ? "Sign In" : "Create Account & Sign In";
  const switchText = isLoginView ? "Don't have an account?" : "Already have an account?";
  const switchLinkText = isLoginView ? "Sign up" : "Sign in";

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100 dark:bg-gray-900 p-4">
      <div className="w-full max-w-md">
        <div className="flex flex-col items-center mb-6">
          <span className="text-5xl mb-2" role="img" aria-label="money bag emoji">💰</span>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">SubSentry</h1>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">{title}</h2>
            <p className="text-gray-500 dark:text-gray-400 mt-1">{subtitle}</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                  <Icons.Email className="h-5 w-5 text-gray-400" />
              </span>
              <input
                type="email"
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-3 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-brand-primary focus:border-brand-primary"
                required
              />
            </div>

            <div className="relative">
               <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                  <Icons.Key className="h-5 w-5 text-gray-400" />
              </span>
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-3 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-brand-primary focus:border-brand-primary"
                required
              />
            </div>

            {localError && (
              <p className="text-red-500 text-sm text-center">{localError}</p>
            )}

            <button
              type="submit"
              className="w-full py-3 px-4 rounded-lg bg-brand-primary text-white font-semibold hover:bg-indigo-700 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-primary"
            >
              {buttonText}
            </button>
          </form>

          {!userExists && (
            <p className="text-center text-sm text-gray-600 dark:text-gray-400 mt-6">
              {switchText}{' '}
              <button onClick={() => setIsLoginView(!isLoginView)} className="font-medium text-brand-primary hover:underline">
                {switchLinkText}
              </button>
            </p>
          )}
        </div>
        
        <div className="mt-6 text-center text-xs text-gray-500 dark:text-gray-400 max-w-xs mx-auto">
            <p className="font-semibold">Privacy First: Your login details are stored ONLY in this browser and are never sent to a server.</p>
        </div>
      </div>
    </div>
  );
};