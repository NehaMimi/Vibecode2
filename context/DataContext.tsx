import React, { createContext, useContext, ReactNode } from 'react';
import { useSubscriptions } from '../hooks/useSubscriptions';
import { Subscription } from '../types';

type DataContextType = {
  subscriptions: Subscription[];
  loading: boolean;
  error: string | null;
  addSubscription: (subscription: Omit<Subscription, 'id'>) => boolean;
  updateSubscription: (subscription: Subscription) => boolean;
  deleteSubscription: (id: string) => boolean;
  isDarkMode: boolean;
  toggleDarkMode: () => void;
};

const DataContext = createContext<DataContextType | undefined>(undefined);

// Fix: Explicitly type DataProvider as a React.FC for robust type checking.
export const DataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const subscriptionsData = useSubscriptions();

  return (
    <DataContext.Provider value={subscriptionsData}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = (): DataContextType => {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};