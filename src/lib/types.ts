export type TransactionType = 'expense' | 'income'

export interface Profile {
  id: string
  full_name: string
  email: string
  currency: string
  language: string
}

export interface Category {
  id: string
  user_id: string
  name: string
  icon: string
  color: string
  is_default: boolean
}

export interface Project {
  id: string
  user_id: string
  name: string
  description: string | null
  start_date: string
  end_date: string | null
  budget_amount: string | null
}

export interface Transaction {
  id: string
  user_id: string
  type: TransactionType
  amount: string
  description: string
  category_id: string
  project_id: string | null
  transaction_date: string
  payment_method: string
  notes: string | null
  created_at: string
}

export interface Budget {
  id: string
  user_id: string
  name: string
  amount: string
  period: string
  category_id: string | null
  project_id: string | null
  starts_on: string
  ends_on: string
}

export const DEFAULT_CATEGORIES = [
  { name: 'Travel', icon: 'plane', color: '#4789d8' },
  { name: 'Food', icon: 'utensils', color: '#ed9d3c' },
  { name: 'Shopping', icon: 'shopping-bag', color: '#a779d5' },
  { name: 'Fuel', icon: 'fuel', color: '#e17d61' },
  { name: 'Bills', icon: 'receipt', color: '#6c91a6' },
  { name: 'Medical', icon: 'heart-pulse', color: '#d86675' },
  { name: 'Education', icon: 'book-open', color: '#558d73' },
  { name: 'Entertainment', icon: 'ticket', color: '#c178a1' },
  { name: 'Business', icon: 'briefcase', color: '#5c7bc2' },
  { name: 'Other', icon: 'circle-ellipsis', color: '#89968e' },
]

export const PAYMENT_METHODS = ['Cash', 'UPI', 'Debit Card', 'Credit Card', 'Bank Transfer', 'Other']
