'use client'

import { Expense, CATEGORIES } from '@/lib/types'
import { CategoryIcon } from './category-icon'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'

interface RecentExpensesProps {
  expenses: Expense[]
}

export function RecentExpenses({ expenses }: RecentExpensesProps) {
  if (expenses.length === 0) {
    return (
      <Card className="border-border">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-medium text-foreground">Recent Expenses</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-center py-8">
            No expenses yet today. Start by adding one above!
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg font-medium text-foreground">Recent Expenses</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {expenses.slice(0, 10).map((expense) => {
          const cat = CATEGORIES.find((c) => c.id === expense.category)!
          const time = new Date(expense.created_at).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          })

          return (
            <div
              key={expense.id}
              className="flex items-center justify-between py-2 border-b border-border last:border-0"
            >
              <div className="flex items-center gap-3">
                <div className={cn('p-2 rounded-lg', cat.bgColor)}>
                  <div className={cat.color}>
                    <CategoryIcon category={expense.category} className="w-4 h-4" />
                  </div>
                </div>
                <div>
                  <p className="text-foreground font-medium">{cat.label}</p>
                  <p className="text-xs text-muted-foreground">
                    {expense.description || time}
                  </p>
                </div>
              </div>
              <span className="text-foreground font-semibold">
                ${Number(expense.amount).toFixed(2)}
              </span>
            </div>
          )
        })}
      </CardContent>
    </Card>
  )
}
