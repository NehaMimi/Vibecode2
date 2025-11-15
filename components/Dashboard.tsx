
import React, { useState, useMemo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { useData } from '../context/DataContext';
import { convertToINR, daysUntil, formatAmount } from '../utils/helpers';
import { Icons } from './icons';
// Fix: Import Currency enum to use it for type-safe currency values.
import { Category, Subscription, Currency } from '../types';
import { CATEGORIES } from '../constants';

const StatCard = ({ title, value, icon }: { title: string; value: string; icon: React.ReactNode }) => (
  <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-md flex items-center space-x-4">
    <div className="bg-indigo-100 dark:bg-indigo-900 p-3 rounded-full">{icon}</div>
    <div>
      <p className="text-sm text-gray-500 dark:text-gray-400">{title}</p>
      <p className="text-xl font-bold text-gray-900 dark:text-white">{value}</p>
    </div>
  </div>
);

interface SubscriptionItemProps {
  sub: Subscription;
  onEdit: (sub: Subscription) => void;
  onDelete: (sub: Subscription) => void;
}

// Fix: Use React.FC and a props interface to correctly type the component and avoid issues with the 'key' prop.
const SubscriptionItem: React.FC<SubscriptionItemProps> = ({ sub, onEdit, onDelete }) => {
  const days = daysUntil(sub.renewalDate);
  let alertColor = 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
  let alertText = `Renewing in ${days} days`;

  if (days <= 7) {
    alertColor = 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
    alertText = days > 1 ? `Renewing in ${days} days` : (days === 1 ? 'Renewing tomorrow' : 'Renewing today');
  } else if (days <= 30) {
    alertColor = 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
  }
  if (days < 0) {
      alertText = 'Expired';
  }

  const amountInr = convertToINR(sub.amount, sub.currency);
  
  return (
    <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm flex items-center justify-between space-x-4">
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-gray-900 dark:text-white truncate">{sub.name}</p>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {formatAmount(sub.amount, sub.currency)} • {sub.renewalDate}
        </p>
        <span className={`inline-block mt-2 px-2 py-1 text-xs font-medium rounded-full ${alertColor}`}>
          {alertText}
        </span>
      </div>
      <div className="flex items-center space-x-2">
        <button onClick={() => onEdit(sub)} className="p-2 text-gray-500 hover:text-brand-primary dark:hover:text-brand-secondary transition-colors rounded-full hover:bg-gray-100 dark:hover:bg-gray-700"><Icons.Edit className="w-5 h-5" /></button>
        <button onClick={() => onDelete(sub)} className="p-2 text-gray-500 hover:text-red-500 transition-colors rounded-full hover:bg-gray-100 dark:hover:bg-gray-700"><Icons.Trash className="w-5 h-5" /></button>
      </div>
    </div>
  );
};


export const Dashboard = ({ onAdd, onEdit, onDelete }: { onAdd: () => void; onEdit: (sub: Subscription) => void; onDelete: (sub: Subscription) => void; }) => {
  const { subscriptions, loading } = useData();
  const [activeFilter, setActiveFilter] = useState<Category | 'All'>('All');

  const filteredSubscriptions = useMemo(() => {
    if (activeFilter === 'All') return subscriptions;
    return subscriptions.filter(sub => sub.category === activeFilter);
  }, [subscriptions, activeFilter]);

  const { totalMonthly, totalAnnual, activeCount, categorySpend } = useMemo(() => {
    const totals = subscriptions.reduce((acc, sub) => {
        const inrAmount = convertToINR(sub.amount, sub.currency);
        acc.totalMonthly += inrAmount;
        acc.categorySpend[sub.category] = (acc.categorySpend[sub.category] || 0) + inrAmount;
        return acc;
    }, { totalMonthly: 0, categorySpend: {} as Record<Category, number> });
    
    return {
      totalMonthly: totals.totalMonthly,
      totalAnnual: totals.totalMonthly * 12,
      activeCount: subscriptions.length,
      categorySpend: Object.entries(totals.categorySpend).map(([name, value]) => ({ name, value }))
    };
  }, [subscriptions]);

  const COLORS = ['#4f46e5', '#34d399', '#f59e0b', '#ef4444', '#8b5cf6', '#3b82f6'];

  if (loading) {
    return <div className="flex items-center justify-center h-screen">Loading...</div>;
  }

  if (subscriptions.length === 0) {
    return (
      <div className="text-center p-8 flex flex-col items-center justify-center h-full">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Welcome to SubSentry!</h2>
        <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-md">
          Start organising your subscriptions by adding your first one. All your data stays on this device, secure and private.
        </p>
        <button 
          onClick={onAdd}
          className="bg-brand-primary text-white font-semibold py-3 px-6 rounded-lg shadow-lg hover:bg-indigo-700 transition-all flex items-center gap-2"
        >
          <Icons.Plus className="w-5 h-5" />
          Add Your First Subscription
        </button>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 space-y-6">
      <header className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Your Subscriptions</h1>
        <button 
          onClick={onAdd}
          className="hidden md:flex items-center gap-2 bg-brand-primary text-white font-semibold py-2 px-4 rounded-lg hover:bg-indigo-700 transition-colors"
        >
          <Icons.Plus className="w-5 h-5" />
          Add New
        </button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Fix: Use Currency.INR enum member instead of a string literal for type safety. */}
        <StatCard title="Total Monthly Spend" value={formatAmount(totalMonthly, Currency.INR)} icon={<Icons.Dashboard className="text-indigo-500 w-6 h-6" />} />
        {/* Fix: Use Currency.INR enum member instead of a string literal for type safety. */}
        <StatCard title="Est. Annual Spend" value={formatAmount(totalAnnual, Currency.INR)} icon={<Icons.Dashboard className="text-indigo-500 w-6 h-6" />} />
        <StatCard title="Active Subscriptions" value={String(activeCount)} icon={<Icons.Dashboard className="text-indigo-500 w-6 h-6" />} />
      </div>

       {categorySpend.length > 0 && (
         <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-md">
            <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">Spending by Category</h3>
            <div style={{ width: '100%', height: 300 }}>
                <ResponsiveContainer>
                    <PieChart>
                        <Pie
                            data={categorySpend}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            outerRadius={100}
                            fill="#8884d8"
                            dataKey="value"
                            nameKey="name"
                            label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        >
                            {categorySpend.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        {/* Fix: Use Currency.INR enum member instead of a string literal for type safety. */}
                        <Tooltip formatter={(value: number) => [formatAmount(value, Currency.INR), 'Spend']}/>
                    </PieChart>
                </ResponsiveContainer>
            </div>
         </div>
       )}

      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Upcoming Renewals</h2>
          <div className="relative md:hidden">
             {/* Mobile Filter Dropdown could be added here */}
          </div>
        </div>
        
        <div className="hidden md:flex border-b border-gray-200 dark:border-gray-700 mb-4">
            <button onClick={() => setActiveFilter('All')} className={`px-4 py-2 text-sm font-medium ${activeFilter === 'All' ? 'text-brand-primary border-b-2 border-brand-primary' : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'}`}>All</button>
            {CATEGORIES.map(cat => (
                <button key={cat} onClick={() => setActiveFilter(cat)} className={`px-4 py-2 text-sm font-medium ${activeFilter === cat ? 'text-brand-primary border-b-2 border-brand-primary' : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'}`}>{cat}</button>
            ))}
        </div>

        <div className="space-y-3">
          {filteredSubscriptions.map(sub => (
            <SubscriptionItem key={sub.id} sub={sub} onEdit={onEdit} onDelete={onDelete} />
          ))}
        </div>
      </div>
    </div>
  );
};