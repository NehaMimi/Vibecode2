import { Currency, Category, PaymentMethod } from './types';

export const FX_RATES = {
  [Currency.USD]: 83.5,
  [Currency.EUR]: 90.2,
  [Currency.GBP]: 105.8,
  [Currency.INR]: 1,
};

export const FX_FEE_PERCENTAGE = 3.5;

export const CURRENCIES = Object.values(Currency);
export const CATEGORIES = Object.values(Category);
export const PAYMENT_METHODS = Object.values(PaymentMethod);

export const CURRENCY_SYMBOLS: Record<Currency, string> = {
  [Currency.INR]: "₹",
  [Currency.USD]: "$",
  [Currency.EUR]: "€",
  [Currency.GBP]: "£",
};

export const STORAGE_KEYS = {
  SUBSCRIPTIONS: 'subSentry_subscriptions',
  DARK_MODE: 'subSentry_darkMode',
  USER_CREDENTIALS: 'subSentry_userCredentials',
  IS_AUTHENTICATED: 'subSentry_isAuthenticated',
};