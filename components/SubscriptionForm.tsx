import React, { useState, useEffect } from 'react';
import { Subscription, Currency, Category, PaymentMethod } from '../types';
import { CURRENCIES, CATEGORIES, PAYMENT_METHODS, CURRENCY_SYMBOLS } from '../constants';
import { Icons } from './icons';
import { convertToINR } from '../utils/helpers';

interface SubscriptionFormProps {
  onSave: (subscription: Omit<Subscription, 'id'> | Subscription) => void;
  onClose: () => void;
  subscriptionToEdit?: Subscription;
}

// Fix: Explicitly type InputField as a React.FC with a props interface for robust type checking.
interface InputFieldProps {
  label: string;
  children: React.ReactNode;
}

const InputField: React.FC<InputFieldProps> = ({ label, children }) => (
    <div>
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{label}</label>
      {children}
    </div>
);

const SelectField = ({ value, onChange, options, placeholder }: { value: string; onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void; options: readonly string[]; placeholder: string }) => (
  <div className="relative">
    <select
      value={value}
      onChange={onChange}
      className="w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-brand-primary focus:border-brand-primary appearance-none"
    >
      <option value="" disabled>{placeholder}</option>
      {options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
    </select>
    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700 dark:text-gray-300">
      <Icons.ChevronDown className="h-4 w-4" />
    </div>
  </div>
);

export const SubscriptionForm: React.FC<SubscriptionFormProps> = ({ onSave, onClose, subscriptionToEdit }) => {
  const [name, setName] = useState('');
  const [amount, setAmount] = useState<number | ''>('');
  const [currency, setCurrency] = useState<Currency>(Currency.INR);
  const [renewalDate, setRenewalDate] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod | ''>('');
  const [category, setCategory] = useState<Category | ''>('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (subscriptionToEdit) {
      setName(subscriptionToEdit.name);
      setAmount(subscriptionToEdit.amount);
      setCurrency(subscriptionToEdit.currency);
      setRenewalDate(subscriptionToEdit.renewalDate.split('/').reverse().join('-')); // YYYY-MM-DD for input
      setPaymentMethod(subscriptionToEdit.paymentMethod);
      setCategory(subscriptionToEdit.category);
    }
  }, [subscriptionToEdit]);
  
  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!name.trim()) newErrors.name = "Name is required";
    if (amount === '' || amount <= 0) newErrors.amount = "Amount must be greater than 0";
    if (!renewalDate) newErrors.renewalDate = "Renewal date is required";
    else {
      const today = new Date();
      today.setHours(0,0,0,0);
      const selectedDate = new Date(renewalDate);
      if(selectedDate < today) newErrors.renewalDate = "Renewal date must be in the future";
    }
    if (!paymentMethod) newErrors.paymentMethod = "Payment method is required";
    if (!category) newErrors.category = "Category is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  
  const handleSave = () => {
    if (!validate()) return;
    
    const formattedDate = new Date(renewalDate).toLocaleDateString('en-GB'); // DD/MM/YYYY

    const subscriptionData = {
      name,
      amount: Number(amount),
      currency,
      renewalDate: formattedDate,
      paymentMethod: paymentMethod as PaymentMethod,
      category: category as Category,
    };

    if (subscriptionToEdit) {
      onSave({ ...subscriptionData, id: subscriptionToEdit.id });
    } else {
      onSave(subscriptionData);
    }
  };

  const inrPreview = currency !== Currency.INR && amount > 0 
    ? convertToINR(Number(amount), currency)
    : 0;
  
  return (
    <div className="bg-gray-50 dark:bg-gray-800 p-4 md:p-6 h-full flex flex-col">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
          {subscriptionToEdit ? "Edit Subscription" : "Add New Subscription"}
        </h2>
        <button onClick={onClose} className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300">
          <Icons.Close className="h-6 w-6" />
        </button>
      </div>
      
      <div className="space-y-4 flex-grow overflow-y-auto pr-2">
         <InputField label="Subscription Name">
            <input 
              type="text" 
              placeholder="e.g. Netflix Premium"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-brand-primary focus:border-brand-primary"
            />
            {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
        </InputField>

        <div className="grid grid-cols-3 gap-4">
            <div className="col-span-2">
              <InputField label="Amount">
                  <input
                      type="number"
                      placeholder="e.g. 799"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value === '' ? '' : parseFloat(e.target.value))}
                      className="w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-brand-primary focus:border-brand-primary"
                  />
                  {errors.amount && <p className="text-red-500 text-xs mt-1">{errors.amount}</p>}
              </InputField>
            </div>
            <div>
              <InputField label="Currency">
                  <SelectField
                      value={currency}
                      onChange={(e) => setCurrency(e.target.value as Currency)}
                      options={CURRENCIES}
                      placeholder="Currency"
                  />
              </InputField>
            </div>
        </div>

        {inrPreview > 0 && (
          <div className="text-sm text-gray-600 dark:text-gray-400 p-2 bg-gray-100 dark:bg-gray-700 rounded-md">
            Approx. <span className="font-semibold text-brand-primary dark:text-brand-secondary">₹{inrPreview.toFixed(2)}</span> in INR (incl. ~3.5% FX fee).
          </div>
        )}

        <InputField label="Next Renewal Date">
          <input
            type="date"
            value={renewalDate}
            onChange={(e) => setRenewalDate(e.target.value)}
            className="w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-brand-primary focus:border-brand-primary"
          />
          {errors.renewalDate && <p className="text-red-500 text-xs mt-1">{errors.renewalDate}</p>}
        </InputField>

        <InputField label="Payment Method">
          <SelectField
            value={paymentMethod}
            onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
            options={PAYMENT_METHODS}
            placeholder="Select payment method"
          />
          {errors.paymentMethod && <p className="text-red-500 text-xs mt-1">{errors.paymentMethod}</p>}
        </InputField>

        <InputField label="Category">
          <SelectField
            value={category}
            onChange={(e) => setCategory(e.target.value as Category)}
            options={CATEGORIES}
            placeholder="Select category"
          />
          {errors.category && <p className="text-red-500 text-xs mt-1">{errors.category}</p>}
        </InputField>
      </div>

      <div className="mt-6 flex gap-4">
        <button 
          onClick={onClose}
          className="w-full py-3 px-4 rounded-lg bg-gray-200 dark:bg-gray-600 text-gray-800 dark:text-gray-200 font-semibold hover:bg-gray-300 dark:hover:bg-gray-500 transition-colors"
        >
          Cancel
        </button>
        <button 
          onClick={handleSave}
          className="w-full py-3 px-4 rounded-lg bg-brand-primary text-white font-semibold hover:bg-indigo-700 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-primary"
        >
          {subscriptionToEdit ? "Save Changes" : "Add Subscription"}
        </button>
      </div>
    </div>
  );
};

// Generic Modal Wrapper
interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
}

export const Modal: React.FC<ModalProps> = ({ isOpen, onClose, children }) => {
  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 z-40 flex justify-center items-center"
      onClick={onClose}
    >
      <div
        className="fixed inset-0 md:inset-auto md:max-w-md w-full md:h-auto md:rounded-xl shadow-xl overflow-hidden transform transition-all"
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );
};