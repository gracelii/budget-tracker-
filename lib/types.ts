export type Category = 'food' | 'transportation' | 'clothes' | 'other'

export interface Expense {
  id: string
  user_id: string
  category: Category
  amount: number
  description: string | null
  created_at: string
}

export interface DailyReport {
  id: string
  user_id: string
  report_date: string
  total_spent: number
  food_total: number
  transportation_total: number
  clothes_total: number
  other_total: number
  email_sent: boolean
  created_at: string
}

export interface Income {
  id: string
  user_id: string
  amount: number
  source: string | null
  created_at: string
}

export const INCOME_SOURCES = [
  'Salary',
  'Freelance',
  'Tips',
  'Side Hustle',
  'Investment',
  'Gift',
  'Other',
] as const

export interface Subscription {
  id: string
  user_id: string
  name: string
  amount: number
  billing_cycle: 'monthly' | 'yearly'
  next_billing_date: string | null
  is_active: boolean
  created_at: string
}

export const COMMON_SUBSCRIPTIONS = [
  'Netflix',
  'Spotify',
  'Apple Music',
  'YouTube Premium',
  'Amazon Prime',
  'Disney+',
  'HBO Max',
  'Hulu',
  'iCloud',
  'Google One',
  'Adobe Creative Cloud',
  'Microsoft 365',
  'Gym Membership',
  'ChatGPT Plus',
] as const

export interface CategoryInfo {
  id: Category
  label: string
  icon: string
  color: string
  bgColor: string
}

export const CATEGORIES: CategoryInfo[] = [
  { id: 'food', label: 'Food', icon: 'utensils', color: 'text-orange-600', bgColor: 'bg-orange-100' },
  { id: 'transportation', label: 'Transportation', icon: 'car', color: 'text-blue-600', bgColor: 'bg-blue-100' },
  { id: 'clothes', label: 'Clothes', icon: 'shirt', color: 'text-pink-600', bgColor: 'bg-pink-100' },
  { id: 'other', label: 'Other', icon: 'package', color: 'text-gray-600', bgColor: 'bg-gray-100' },
]
