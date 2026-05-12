'use client'

import { useState } from 'react'
import { Category, CATEGORIES } from '@/lib/types'
import { CategoryIcon } from './category-icon'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

const DEFAULT_SUGGESTIONS: Record<Category, string[]> = {
  food: ['Starbucks', 'Chipotle', 'McDonald\'s', 'Grocery Store', 'Uber Eats', 'DoorDash'],
  transportation: ['Lyft', 'Uber', 'Gas Station', 'Parking', 'Metro/Bus', 'Toll'],
  clothes: ['Zara', 'H&M', 'Nike', 'Target', 'Amazon', 'Nordstrom'],
  other: ['Amazon', 'Pharmacy', 'Entertainment', 'Subscription', 'Gift', 'Bills'],
}

interface AmountInputProps {
  category: Category
  onSubmit: (amount: number, description?: string) => void
  onBack: () => void
  isLoading?: boolean
  frequentDescriptions?: string[]
}

export function AmountInput({ category, onSubmit, onBack, isLoading, frequentDescriptions }: AmountInputProps) {
  const [amount, setAmount] = useState('')
  const [description, setDescription] = useState('')
  
  const categoryInfo = CATEGORIES.find((c) => c.id === category)!
  
  // Use frequent descriptions if available, otherwise fall back to defaults
  const suggestions = frequentDescriptions && frequentDescriptions.length > 0
    ? frequentDescriptions
    : DEFAULT_SUGGESTIONS[category]

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const numAmount = parseFloat(amount)
    if (numAmount > 0) {
      onSubmit(numAmount, description || undefined)
    }
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] px-4">
      <button
        onClick={onBack}
        className="self-start mb-8 text-muted-foreground hover:text-foreground transition-colors flex items-center gap-2"
      >
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M19 12H5M12 19l-7-7 7-7" />
        </svg>
        Back
      </button>

      <div className={cn('p-4 rounded-2xl mb-6', categoryInfo.bgColor)}>
        <div className={categoryInfo.color}>
          <CategoryIcon category={category} className="w-16 h-16" />
        </div>
      </div>

      <h1 className="text-2xl font-semibold text-foreground mb-2 text-center">
        How much did you spend on {categoryInfo.label.toLowerCase()}?
      </h1>
      <p className="text-muted-foreground mb-8 text-center">
        Enter the amount below
      </p>

      <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-4">
        <div className="relative">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-2xl text-muted-foreground">$</span>
          <Input
            type="number"
            step="0.01"
            min="0.01"
            placeholder="0.00"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="pl-10 text-2xl h-14 text-center font-semibold"
            autoFocus
            required
          />
        </div>

        <div className="space-y-2">
          <Input
            type="text"
            placeholder="Add a note (optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="h-12"
          />
          <div className="flex flex-wrap gap-2">
            {suggestions.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => setDescription(suggestion)}
                className={cn(
                  'px-3 py-1.5 text-sm rounded-full border transition-colors',
                  description === suggestion
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'bg-secondary text-secondary-foreground border-border hover:bg-accent'
                )}
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>

        <Button 
          type="submit" 
          className="w-full h-12 text-lg font-medium"
          disabled={!amount || parseFloat(amount) <= 0 || isLoading}
        >
          {isLoading ? 'Saving...' : 'Add Expense'}
        </Button>
      </form>
    </div>
  )
}
