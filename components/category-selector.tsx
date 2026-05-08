'use client'

import { Category, CATEGORIES } from '@/lib/types'
import { CategoryIcon } from './category-icon'
import { cn } from '@/lib/utils'

interface CategorySelectorProps {
  onSelect: (category: Category) => void
}

export function CategorySelector({ onSelect }: CategorySelectorProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] px-4">
      <h1 className="text-2xl font-semibold text-foreground mb-2 text-center text-balance">
        What did you just spend money on?
      </h1>
      <p className="text-muted-foreground mb-8 text-center">
        Select a category to track your expense
      </p>
      
      <div className="grid grid-cols-2 gap-4 w-full max-w-sm">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => onSelect(cat.id)}
            className={cn(
              'flex flex-col items-center justify-center p-6 rounded-2xl transition-all duration-200',
              'hover:scale-105 active:scale-95',
              'border-2 border-transparent hover:border-border',
              cat.bgColor
            )}
          >
            <div className={cn('mb-3', cat.color)}>
              <CategoryIcon category={cat.id} className="w-12 h-12" />
            </div>
            <span className={cn('font-medium text-lg', cat.color)}>
              {cat.label}
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}
