
export enum Currency {
  INR = "INR",
  USD = "USD",
  EUR = "EUR",
  GBP = "GBP",
}

export enum Category {
  OTT = "OTT",
  SaaS = "SaaS",
  Food = "Food",
  Fitness = "Fitness",
  Education = "Education",
  Other = "Other",
}

export enum PaymentMethod {
  UPI = "UPI",
  CreditCard = "Credit Card",
  DebitCard = "Debit Card",
  NetBanking = "Net Banking",
}

export interface Subscription {
  id: string;
  name: string;
  amount: number;
  currency: Currency;
  renewalDate: string; // DD/MM/YYYY
  paymentMethod: PaymentMethod;
  category: Category;
}

export interface ToastMessage {
  id: number;
  message: string;
  type: 'success' | 'error';
}

// Fix: Add and export the missing UserCredentials interface used for authentication.
export interface UserCredentials {
  email: string;
  password: string;
}
