'use client'

import { Expense, CATEGORIES } from '@/lib/types'
import { CategoryIcon } from './category-icon'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'

interface TodaySummaryProps {
  expenses: Expense[]
}

export function TodaySummary({ expenses }: TodaySummaryProps) {
  const totalSpent = expenses.reduce((sum, exp) => sum + Number(exp.amount), 0)
  
  const categoryTotals = CATEGORIES.map((cat) => {
    const total = expenses
      .filter((exp) => exp.category === cat.id)
      .reduce((sum, exp) => sum + Number(exp.amount), 0)
    return { ...cat, total }
  })

  return (
    <Card className="border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg font-medium text-foreground">{"Today's Spending"}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-4xl font-bold text-foreground mb-6">
          ${totalSpent.toFixed(2)}
        </div>
        
        <div className="space-y-3">
          {categoryTotals.map((cat) => (
            <div key={cat.id} className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={cn('p-2 rounded-lg', cat.bgColor)}>
                  <div className={cat.color}>
                    <CategoryIcon category={cat.id} className="w-5 h-5" />
                  </div>
                </div>
                <span className="text-foreground font-medium">{cat.label}</span>
              </div>
              <span className="text-foreground font-semibold">
                ${cat.total.toFixed(2)}
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
