import { Currency } from '../types';
import { FX_RATES, FX_FEE_PERCENTAGE, CURRENCY_SYMBOLS } from '../constants';

/**
 * Converts an amount from a foreign currency to INR, including a transaction fee.
 */
export const convertToINR = (amount: number, currency: Currency): number => {
  if (currency === Currency.INR) {
    return amount;
  }
  const baseConversion = amount * FX_RATES[currency];
  const fee = baseConversion * (FX_FEE_PERCENTAGE / 100);
  return baseConversion + fee;
};

/**
 * Parses a DD/MM/YYYY date string into a Date object.
 */
export const parseDate = (dateStr: string): Date => {
  const parts = dateStr.split('/');
  // Note: parts[1] - 1 because months are 0-indexed in JavaScript
  return new Date(Number(parts[2]), Number(parts[1]) - 1, Number(parts[0]));
};

/**
 * Calculates the number of days between today and a future date.
 */
export const daysUntil = (dateStr: string): number => {
  const futureDate = parseDate(dateStr);
  const today = new Date();
  today.setHours(0, 0, 0, 0); // Normalize to the start of the day
  const diffTime = futureDate.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
};

/**
 * Formats a number into a locale-specific string, handling large Indian currency formats.
 */
export const formatAmount = (amount: number, currency: Currency): string => {
    const symbol = CURRENCY_SYMBOLS[currency];
    if (currency === Currency.INR && amount >= 100000) {
        const lakhs = amount / 100000;
        return `${symbol}${lakhs.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} L`;
    }
    return `${symbol}${amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

/**
 * Generates a unique ID.
 */
export const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substring(2);
};