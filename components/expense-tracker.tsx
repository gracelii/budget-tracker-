'use client'

import { useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Category, Expense } from '@/lib/types'
import { CategorySelector } from './category-selector'
import { AmountInput } from './amount-input'
import { TodaySummary } from './today-summary'
import { RecentExpenses } from './recent-expenses'
import { Button } from '@/components/ui/button'
import useSWR, { mutate } from 'swr'

interface ExpenseTrackerProps {
  userId: string
}

async function fetchTodayExpenses(userId: string): Promise<Expense[]> {
  const supabase = createClient()
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  
  const { data, error } = await supabase
    .from('expenses')
    .select('*')
    .eq('user_id', userId)
    .gte('created_at', today.toISOString())
    .order('created_at', { ascending: false })
  
  if (error) throw error
  return data || []
}

async function fetchFrequentDescriptions(userId: string): Promise<Record<Category, string[]>> {
  const supabase = createClient()
  
  const { data, error } = await supabase
    .from('expenses')
    .select('category, description')
    .eq('user_id', userId)
    .not('description', 'is', null)
    .order('created_at', { ascending: false })
    .limit(500)
  
  if (error) throw error
  
  // Count frequency of each description per category
  const counts: Record<Category, Record<string, number>> = {
    food: {},
    transportation: {},
    clothes: {},
    other: {},
  }
  
  for (const expense of data || []) {
    if (expense.description) {
      const cat = expense.category as Category
      counts[cat][expense.description] = (counts[cat][expense.description] || 0) + 1
    }
  }
  
  // Sort by frequency and return top 6 per category
  const result: Record<Category, string[]> = {
    food: [],
    transportation: [],
    clothes: [],
    other: [],
  }
  
  for (const cat of Object.keys(counts) as Category[]) {
    result[cat] = Object.entries(counts[cat])
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([desc]) => desc)
  }
  
  return result
}

export function ExpenseTracker({ userId }: ExpenseTrackerProps) {
  const [step, setStep] = useState<'category' | 'amount'>('category')
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showSuccess, setShowSuccess] = useState(false)

  const { data: expenses = [], error } = useSWR(
    ['expenses', userId],
    () => fetchTodayExpenses(userId),
    { refreshInterval: 30000 }
  )

  const { data: frequentDescriptions } = useSWR(
    ['frequent-descriptions', userId],
    () => fetchFrequentDescriptions(userId),
    { revalidateOnFocus: false }
  )

  const handleCategorySelect = useCallback((category: Category) => {
    setSelectedCategory(category)
    setStep('amount')
  }, [])

  const handleBack = useCallback(() => {
    setStep('category')
    setSelectedCategory(null)
  }, [])

  const handleSubmit = useCallback(async (amount: number, description?: string) => {
    if (!selectedCategory) return
    
    setIsSubmitting(true)
    const supabase = createClient()
    
    try {
      const { error } = await supabase.from('expenses').insert({
        user_id: userId,
        category: selectedCategory,
        amount,
        description: description || null,
      })
      
      if (error) throw error
      
      // Refresh expenses and suggestions
      mutate(['expenses', userId])
      mutate(['frequent-descriptions', userId])
      
      // Show success and reset
      setShowSuccess(true)
      setTimeout(() => {
        setShowSuccess(false)
        setStep('category')
        setSelectedCategory(null)
      }, 1500)
    } catch (err) {
      console.error('Error adding expense:', err)
    } finally {
      setIsSubmitting(false)
    }
  }, [selectedCategory, userId])

  if (showSuccess) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] px-4">
        <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mb-4">
          <svg className="w-10 h-10 text-green-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M20 6L9 17l-5-5" />
          </svg>
        </div>
        <h2 className="text-2xl font-semibold text-foreground">Expense Added!</h2>
        <p className="text-muted-foreground mt-2">Your spending has been tracked</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] px-4">
        <p className="text-destructive mb-4">Error loading expenses</p>
        <Button onClick={() => mutate(['expenses', userId])}>Try Again</Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {step === 'category' ? (
        <>
          <CategorySelector onSelect={handleCategorySelect} />
          <div className="px-4 space-y-4">
            <TodaySummary expenses={expenses} />
            <RecentExpenses expenses={expenses} />
          </div>
        </>
      ) : (
        <AmountInput
          category={selectedCategory!}
          onSubmit={handleSubmit}
          onBack={handleBack}
          isLoading={isSubmitting}
          frequentDescriptions={frequentDescriptions?.[selectedCategory!]}
        />
      )}
    </div>
  )
}
