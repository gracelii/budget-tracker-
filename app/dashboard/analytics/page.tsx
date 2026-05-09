'use client'

import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ArrowLeft, TrendingUp, TrendingDown } from 'lucide-react'
import Link from 'next/link'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'

interface DayData {
  day: string
  date: string
  income: number
  expenses: number
  net: number
}

export default function AnalyticsPage() {
  const [weeklyData, setWeeklyData] = useState<DayData[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [totals, setTotals] = useState({ income: 0, expenses: 0, net: 0 })
  
  const supabase = createClient()

  const fetchWeeklyData = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const days: DayData[] = []
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
    
    // Get data for the last 7 days
    for (let i = 6; i >= 0; i--) {
      const date = new Date()
      date.setDate(date.getDate() - i)
      date.setHours(0, 0, 0, 0)
      
      const nextDate = new Date(date)
      nextDate.setDate(nextDate.getDate() + 1)
      
      // Fetch expenses for this day
      const { data: expenseData } = await supabase
        .from('expenses')
        .select('amount')
        .eq('user_id', user.id)
        .gte('created_at', date.toISOString())
        .lt('created_at', nextDate.toISOString())
      
      // Fetch income for this day
      const { data: incomeData } = await supabase
        .from('income')
        .select('amount')
        .eq('user_id', user.id)
        .gte('created_at', date.toISOString())
        .lt('created_at', nextDate.toISOString())
      
      const dayExpenses = expenseData?.reduce((sum, e) => sum + Number(e.amount), 0) || 0
      const dayIncome = incomeData?.reduce((sum, e) => sum + Number(e.amount), 0) || 0
      
      days.push({
        day: dayNames[date.getDay()],
        date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        income: dayIncome,
        expenses: dayExpenses,
        net: dayIncome - dayExpenses,
      })
    }
    
    setWeeklyData(days)
    
    const totalIncome = days.reduce((sum, d) => sum + d.income, 0)
    const totalExpenses = days.reduce((sum, d) => sum + d.expenses, 0)
    setTotals({
      income: totalIncome,
      expenses: totalExpenses,
      net: totalIncome - totalExpenses,
    })
    
    setIsLoading(false)
  }, [supabase])

  useEffect(() => {
    fetchWeeklyData()
  }, [fetchWeeklyData])

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Loading analytics...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-10 bg-background/95 backdrop-blur border-b">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/dashboard">
              <ArrowLeft className="h-5 w-5" />
            </Link>
          </Button>
          <h1 className="text-xl font-semibold">Weekly Analytics</h1>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6 space-y-6">
        {/* Summary Cards */}
        <div className="grid grid-cols-3 gap-3">
          <Card>
            <CardContent className="pt-4">
              <div className="flex items-center gap-2 mb-1">
                <TrendingUp className="h-4 w-4 text-green-600" />
                <span className="text-xs text-muted-foreground">Income</span>
              </div>
              <p className="text-xl font-bold text-green-600">${totals.income.toFixed(2)}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4">
              <div className="flex items-center gap-2 mb-1">
                <TrendingDown className="h-4 w-4 text-red-500" />
                <span className="text-xs text-muted-foreground">Expenses</span>
              </div>
              <p className="text-xl font-bold text-red-500">${totals.expenses.toFixed(2)}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs text-muted-foreground">Net</span>
              </div>
              <p className={`text-xl font-bold ${totals.net >= 0 ? 'text-green-600' : 'text-red-500'}`}>
                {totals.net >= 0 ? '+' : ''}${totals.net.toFixed(2)}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Bar Chart - Income vs Expenses */}
        <Card>
          <CardHeader>
            <CardTitle>Income vs Expenses (Last 7 Days)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis 
                    dataKey="day" 
                    tick={{ fontSize: 12 }}
                    className="text-muted-foreground"
                  />
                  <YAxis 
                    tick={{ fontSize: 12 }}
                    tickFormatter={(value) => `$${value}`}
                    className="text-muted-foreground"
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                    }}
                    formatter={(value: number) => [`$${value.toFixed(2)}`, '']}
                    labelFormatter={(label, payload) => {
                      if (payload && payload[0]) {
                        return payload[0].payload.date
                      }
                      return label
                    }}
                  />
                  <Legend />
                  <Bar 
                    dataKey="income" 
                    name="Income" 
                    fill="hsl(142, 76%, 36%)" 
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar 
                    dataKey="expenses" 
                    name="Expenses" 
                    fill="hsl(0, 84%, 60%)" 
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Net Income Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Daily Net (Income - Expenses)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis 
                    dataKey="day" 
                    tick={{ fontSize: 12 }}
                    className="text-muted-foreground"
                  />
                  <YAxis 
                    tick={{ fontSize: 12 }}
                    tickFormatter={(value) => `$${value}`}
                    className="text-muted-foreground"
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                    }}
                    formatter={(value: number) => [`$${value.toFixed(2)}`, 'Net']}
                    labelFormatter={(label, payload) => {
                      if (payload && payload[0]) {
                        return payload[0].payload.date
                      }
                      return label
                    }}
                  />
                  <Bar 
                    dataKey="net" 
                    name="Net" 
                    fill="hsl(var(--primary))"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Daily Breakdown Table */}
        <Card>
          <CardHeader>
            <CardTitle>Daily Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {weeklyData.map((day) => (
                <div
                  key={day.date}
                  className="flex items-center justify-between py-3 px-4 rounded-lg bg-secondary/50"
                >
                  <div>
                    <p className="font-medium">{day.day}</p>
                    <p className="text-sm text-muted-foreground">{day.date}</p>
                  </div>
                  <div className="flex items-center gap-6 text-sm">
                    <div className="text-right">
                      <p className="text-green-600">+${day.income.toFixed(2)}</p>
                      <p className="text-xs text-muted-foreground">income</p>
                    </div>
                    <div className="text-right">
                      <p className="text-red-500">-${day.expenses.toFixed(2)}</p>
                      <p className="text-xs text-muted-foreground">spent</p>
                    </div>
                    <div className="text-right min-w-[80px]">
                      <p className={`font-medium ${day.net >= 0 ? 'text-green-600' : 'text-red-500'}`}>
                        {day.net >= 0 ? '+' : ''}${day.net.toFixed(2)}
                      </p>
                      <p className="text-xs text-muted-foreground">net</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
