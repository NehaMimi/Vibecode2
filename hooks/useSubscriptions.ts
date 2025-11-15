
import { useState, useEffect, useCallback } from 'react';
import { Subscription } from '../types';
import { windowStorage } from '../services/storageService';
import { STORAGE_KEYS } from '../constants';
import { generateId } from '../utils/helpers';

export const useSubscriptions = () => {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(false);

  useEffect(() => {
    try {
      setLoading(true);
      const storedSubscriptions = windowStorage.getItem<Subscription[]>(STORAGE_KEYS.SUBSCRIPTIONS) || [];
      const storedDarkMode = windowStorage.getItem<boolean>(STORAGE_KEYS.DARK_MODE) || false;

      // Sort by renewal date ascending
      storedSubscriptions.sort((a, b) => {
          const dateA = new Date(a.renewalDate.split('/').reverse().join('-')).getTime();
          const dateB = new Date(b.renewalDate.split('/').reverse().join('-')).getTime();
          return dateA - dateB;
      });

      setSubscriptions(storedSubscriptions);
      setIsDarkMode(storedDarkMode);
      if (storedDarkMode) {
        document.documentElement.classList.add('dark');
      }
    } catch (e) {
      setError("Failed to load data. Your browser may not support local storage or it's disabled.");
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  const persistSubscriptions = (subs: Subscription[]) => {
    // Sort before persisting to maintain order on next load
    subs.sort((a, b) => {
        const dateA = new Date(a.renewalDate.split('/').reverse().join('-')).getTime();
        const dateB = new Date(b.renewalDate.split('/').reverse().join('-')).getTime();
        return dateA - dateB;
    });
    if (!windowStorage.setItem(STORAGE_KEYS.SUBSCRIPTIONS, subs)) {
        setError("Could not save subscriptions. Changes will be lost on refresh.");
        return false;
    }
    setError(null);
    return true;
  };

  const addSubscription = useCallback((subscription: Omit<Subscription, 'id'>) => {
    const newSubscription = { ...subscription, id: generateId() };
    const newSubscriptions = [...subscriptions, newSubscription];
    if (persistSubscriptions(newSubscriptions)) {
        setSubscriptions(newSubscriptions);
        return true;
    }
    return false;
  }, [subscriptions]);

  const updateSubscription = useCallback((updatedSubscription: Subscription) => {
    const newSubscriptions = subscriptions.map(sub => 
      sub.id === updatedSubscription.id ? updatedSubscription : sub
    );
    if (persistSubscriptions(newSubscriptions)) {
        setSubscriptions(newSubscriptions);
        return true;
    }
    return false;
  }, [subscriptions]);

  const deleteSubscription = useCallback((id: string) => {
    const newSubscriptions = subscriptions.filter(sub => sub.id !== id);
    if (persistSubscriptions(newSubscriptions)) {
        setSubscriptions(newSubscriptions);
        return true;
    }
    return false;
  }, [subscriptions]);

  const toggleDarkMode = useCallback(() => {
    const newDarkMode = !isDarkMode;
    setIsDarkMode(newDarkMode);
    if (windowStorage.setItem(STORAGE_KEYS.DARK_MODE, newDarkMode)) {
        if (newDarkMode) {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
    } else {
        setError("Could not save theme preference.");
    }
  }, [isDarkMode]);

  return {
    subscriptions,
    loading,
    error,
    addSubscription,
    updateSubscription,
    deleteSubscription,
    isDarkMode,
    toggleDarkMode,
  };
};
