'use client'

import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Income, INCOME_SOURCES } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { DollarSign, Plus, TrendingUp } from 'lucide-react'
import { cn } from '@/lib/utils'

interface IncomeTrackerProps {
  userId: string
}

export function IncomeTracker({ userId }: IncomeTrackerProps) {
  const [isAdding, setIsAdding] = useState(false)
  const [amount, setAmount] = useState('')
  const [source, setSource] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [todayIncome, setTodayIncome] = useState<Income[]>([])
  const [weeklyTotal, setWeeklyTotal] = useState(0)
  
  const supabase = createClient()

  const fetchIncome = useCallback(async () => {
    // Get today's income
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    
    const { data: todayData } = await supabase
      .from('income')
      .select('*')
      .eq('user_id', userId)
      .gte('created_at', today.toISOString())
      .order('created_at', { ascending: false })
    
    if (todayData) {
      setTodayIncome(todayData)
    }

    // Get this week's total (last 7 days)
    const weekAgo = new Date()
    weekAgo.setDate(weekAgo.getDate() - 7)
    weekAgo.setHours(0, 0, 0, 0)
    
    const { data: weekData } = await supabase
      .from('income')
      .select('amount')
      .eq('user_id', userId)
      .gte('created_at', weekAgo.toISOString())
    
    if (weekData) {
      const total = weekData.reduce((sum, item) => sum + Number(item.amount), 0)
      setWeeklyTotal(total)
    }
  }, [supabase, userId])

  useEffect(() => {
    fetchIncome()
  }, [fetchIncome])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!amount || isLoading) return

    setIsLoading(true)
    
    const { error } = await supabase.from('income').insert({
      user_id: userId,
      amount: parseFloat(amount),
      source: source || null,
    })

    if (!error) {
      setAmount('')
      setSource('')
      setIsAdding(false)
      fetchIncome()
    }
    
    setIsLoading(false)
  }

  const todayTotal = todayIncome.reduce((sum, item) => sum + Number(item.amount), 0)

  return (
    <Card className="border-2 border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <div className="p-2 rounded-full bg-primary/10">
            <TrendingUp className="h-5 w-5 text-primary" />
          </div>
          <span>Income Tracker</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Today's and Weekly Summary */}
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3 rounded-lg bg-card border">
            <p className="text-xs text-muted-foreground">Today&apos;s Earnings</p>
            <p className="text-xl font-bold text-primary">${todayTotal.toFixed(2)}</p>
          </div>
          <div className="p-3 rounded-lg bg-card border">
            <p className="text-xs text-muted-foreground">This Week</p>
            <p className="text-xl font-bold text-foreground">${weeklyTotal.toFixed(2)}</p>
          </div>
        </div>

        {!isAdding ? (
          <Button 
            onClick={() => setIsAdding(true)} 
            className="w-full"
            variant="outline"
          >
            <Plus className="h-4 w-4 mr-2" />
            How much money have you made today?
          </Button>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="relative">
              <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                type="number"
                step="0.01"
                min="0"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="pl-10 h-12 text-lg"
                autoFocus
              />
            </div>
            
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Source (optional)</p>
              <div className="flex flex-wrap gap-2">
                {INCOME_SOURCES.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSource(s)}
                    className={cn(
                      'px-3 py-1.5 text-sm rounded-full border transition-colors',
                      source === s
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'bg-secondary text-secondary-foreground border-border hover:bg-accent'
                    )}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-2">
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  setIsAdding(false)
                  setAmount('')
                  setSource('')
                }}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={!amount || isLoading}
                className="flex-1"
              >
                {isLoading ? 'Adding...' : 'Add Income'}
              </Button>
            </div>
          </form>
        )}

        {/* Recent Income */}
        {todayIncome.length > 0 && (
          <div className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground">Today&apos;s Income</p>
            <div className="space-y-1">
              {todayIncome.slice(0, 3).map((income) => (
                <div
                  key={income.id}
                  className="flex items-center justify-between py-2 px-3 rounded-lg bg-secondary/50"
                >
                  <span className="text-sm text-muted-foreground">
                    {income.source || 'Income'}
                  </span>
                  <span className="font-medium text-primary">
                    +${Number(income.amount).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
