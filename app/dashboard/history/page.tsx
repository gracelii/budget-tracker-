'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { DashboardHeader } from '@/components/dashboard-header'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { CategoryIcon } from '@/components/category-icon'
import { CATEGORIES, Expense } from '@/lib/types'
import { cn } from '@/lib/utils'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

interface GroupedExpenses {
  date: string
  displayDate: string
  expenses: Expense[]
  total: number
  categoryTotals: Record<string, number>
}

export default function HistoryPage() {
  const [email, setEmail] = useState<string | undefined>()
  const [groupedExpenses, setGroupedExpenses] = useState<GroupedExpenses[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    async function loadHistory() {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      
      if (!user) {
        router.push('/auth/login')
        return
      }
      
      setEmail(user.email)

      // Fetch all expenses from the last 30 days
      const thirtyDaysAgo = new Date()
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
      
      const { data: expenses, error } = await supabase
        .from('expenses')
        .select('*')
        .eq('user_id', user.id)
        .gte('created_at', thirtyDaysAgo.toISOString())
        .order('created_at', { ascending: false })
      
      if (error) {
        console.error('Error fetching expenses:', error)
        setIsLoading(false)
        return
      }

      // Group expenses by date
      const grouped = new Map<string, Expense[]>()
      
      for (const expense of expenses || []) {
        const date = new Date(expense.created_at).toLocaleDateString('en-CA') // YYYY-MM-DD format
        if (!grouped.has(date)) {
          grouped.set(date, [])
        }
        grouped.get(date)!.push(expense)
      }

      // Convert to array with totals
      const today = new Date().toLocaleDateString('en-CA')
      const yesterday = new Date(Date.now() - 86400000).toLocaleDateString('en-CA')
      
      const result: GroupedExpenses[] = []
      grouped.forEach((expenses, date) => {
        const total = expenses.reduce((sum, exp) => sum + Number(exp.amount), 0)
        const categoryTotals: Record<string, number> = {}
        
        for (const exp of expenses) {
          categoryTotals[exp.category] = (categoryTotals[exp.category] || 0) + Number(exp.amount)
        }

        let displayDate: string
        if (date === today) {
          displayDate = 'Today'
        } else if (date === yesterday) {
          displayDate = 'Yesterday'
        } else {
          displayDate = new Date(date + 'T00:00:00').toLocaleDateString('en-US', {
            weekday: 'long',
            month: 'short',
            day: 'numeric',
          })
        }

        result.push({ date, displayDate, expenses, total, categoryTotals })
      })

      setGroupedExpenses(result)
      setIsLoading(false)
    }

    loadHistory()
  }, [router])

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader email={email} />
      <main className="max-w-2xl mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-foreground">Spending History</h2>
            <p className="text-muted-foreground">Last 30 days of expenses</p>
          </div>
          <Button variant="outline" asChild>
            <Link href="/dashboard">
              <svg className="w-4 h-4 mr-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M19 12H5M12 19l-7-7 7-7" />
              </svg>
              Back
            </Link>
          </Button>
        </div>

        {groupedExpenses.length > 0 ? (
          <div className="space-y-6">
            {groupedExpenses.map((group) => (
              <Card key={group.date} className="border-border">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg font-medium text-foreground">
                      {group.displayDate}
                    </CardTitle>
                    <span className="text-xl font-bold text-primary">
                      ${group.total.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex gap-3 mt-2">
                    {CATEGORIES.map((cat) => {
                      const amount = group.categoryTotals[cat.id] || 0
                      if (amount === 0) return null
                      return (
                        <div key={cat.id} className="flex items-center gap-1.5 text-sm text-muted-foreground">
                          <div className={cn('p-1 rounded', cat.bgColor)}>
                            <div className={cat.color}>
                              <CategoryIcon category={cat.id} className="w-3 h-3" />
                            </div>
                          </div>
                          <span>${amount.toFixed(0)}</span>
                        </div>
                      )
                    })}
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="space-y-2">
                    {group.expenses.map((expense) => {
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
                              <p className="text-foreground font-medium">
                                {expense.description || cat.label}
                              </p>
                              <p className="text-xs text-muted-foreground">{time}</p>
                            </div>
                          </div>
                          <span className="text-foreground font-semibold">
                            ${Number(expense.amount).toFixed(2)}
                          </span>
                        </div>
                      )
                    })}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="w-16 h-16 rounded-2xl bg-secondary flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-muted-foreground" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
                <line x1="16" x2="16" y1="2" y2="6" />
                <line x1="8" x2="8" y1="2" y2="6" />
                <line x1="3" x2="21" y1="10" y2="10" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">No expenses yet</h3>
            <p className="text-muted-foreground mb-4">
              Start tracking your spending to see your history here.
            </p>
            <Button asChild>
              <Link href="/dashboard">Add Your First Expense</Link>
            </Button>
          </div>
        )}
      </main>
    </div>
  )
}
