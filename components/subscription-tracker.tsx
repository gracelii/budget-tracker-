'use client'

import { useState } from 'react'
import useSWR, { mutate } from 'swr'
import { createClient } from '@/lib/supabase/client'
import { Subscription, COMMON_SUBSCRIPTIONS } from '@/lib/types'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import { CreditCard, Plus, Trash2, X, RefreshCw } from 'lucide-react'

async function fetchSubscriptions(userId: string): Promise<Subscription[]> {
  const supabase = createClient()
  
  const { data, error } = await supabase
    .from('subscriptions')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
  
  if (error) throw error
  return data || []
}

interface SubscriptionTrackerProps {
  userId: string
}

export function SubscriptionTracker({ userId }: SubscriptionTrackerProps) {
  const [isAdding, setIsAdding] = useState(false)
  const [name, setName] = useState('')
  const [amount, setAmount] = useState('')
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const { data: subscriptions = [], error } = useSWR(
    ['subscriptions', userId],
    () => fetchSubscriptions(userId)
  )

  const activeSubscriptions = subscriptions.filter(s => s.is_active)
  const monthlyTotal = activeSubscriptions.reduce((sum, sub) => {
    if (sub.billing_cycle === 'yearly') {
      return sum + (sub.amount / 12)
    }
    return sum + sub.amount
  }, 0)

  const handleAddSubscription = async () => {
    if (!name.trim() || !amount) return

    setIsSubmitting(true)
    try {
      const supabase = createClient()
      const { error } = await supabase.from('subscriptions').insert({
        user_id: userId,
        name: name.trim(),
        amount: parseFloat(amount),
        billing_cycle: billingCycle,
        is_active: true,
      })

      if (error) throw error

      mutate(['subscriptions', userId])
      setName('')
      setAmount('')
      setBillingCycle('monthly')
      setIsAdding(false)
    } catch (err) {
      console.error('Failed to add subscription:', err)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleToggleActive = async (id: string, currentStatus: boolean) => {
    try {
      const supabase = createClient()
      const { error } = await supabase
        .from('subscriptions')
        .update({ is_active: !currentStatus })
        .eq('id', id)

      if (error) throw error
      mutate(['subscriptions', userId])
    } catch (err) {
      console.error('Failed to toggle subscription:', err)
    }
  }

  const handleDelete = async (id: string) => {
    try {
      const supabase = createClient()
      const { error } = await supabase
        .from('subscriptions')
        .delete()
        .eq('id', id)

      if (error) throw error
      mutate(['subscriptions', userId])
    } catch (err) {
      console.error('Failed to delete subscription:', err)
    }
  }

  if (error) {
    return (
      <Card>
        <CardContent className="pt-6">
          <p className="text-destructive text-center">Failed to load subscriptions</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-lg">
            <CreditCard className="h-5 w-5 text-primary" />
            Subscriptions
          </CardTitle>
          {!isAdding && (
            <Button variant="ghost" size="sm" onClick={() => setIsAdding(true)}>
              <Plus className="h-4 w-4 mr-1" />
              Add
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Monthly Total */}
        <div className="bg-secondary/50 rounded-lg p-4 text-center">
          <p className="text-sm text-muted-foreground">Monthly Total</p>
          <p className="text-3xl font-bold text-foreground">${monthlyTotal.toFixed(2)}</p>
          <p className="text-xs text-muted-foreground mt-1">
            {activeSubscriptions.length} active subscription{activeSubscriptions.length !== 1 ? 's' : ''}
          </p>
        </div>

        {/* Add Form */}
        {isAdding && (
          <div className="border border-border rounded-lg p-4 space-y-3">
            <div className="flex items-center justify-between">
              <p className="font-medium text-foreground">Add Subscription</p>
              <Button variant="ghost" size="sm" onClick={() => setIsAdding(false)}>
                <X className="h-4 w-4" />
              </Button>
            </div>

            {/* Quick Suggestions */}
            <div className="flex flex-wrap gap-2">
              {COMMON_SUBSCRIPTIONS.slice(0, 8).map((sub) => (
                <button
                  key={sub}
                  type="button"
                  onClick={() => setName(sub)}
                  className={cn(
                    'px-3 py-1.5 text-xs rounded-full border transition-colors',
                    name === sub
                      ? 'bg-primary text-primary-foreground border-primary'
                      : 'bg-secondary text-secondary-foreground border-border hover:bg-accent'
                  )}
                >
                  {sub}
                </button>
              ))}
            </div>

            <Input
              type="text"
              placeholder="Subscription name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />

            <div className="flex gap-2">
              <div className="relative flex-1">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                <Input
                  type="number"
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="pl-7"
                  step="0.01"
                  min="0"
                />
              </div>
              <div className="flex rounded-md border border-border overflow-hidden">
                <button
                  type="button"
                  onClick={() => setBillingCycle('monthly')}
                  className={cn(
                    'px-3 py-2 text-sm transition-colors',
                    billingCycle === 'monthly'
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-background text-foreground hover:bg-accent'
                  )}
                >
                  Monthly
                </button>
                <button
                  type="button"
                  onClick={() => setBillingCycle('yearly')}
                  className={cn(
                    'px-3 py-2 text-sm transition-colors',
                    billingCycle === 'yearly'
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-background text-foreground hover:bg-accent'
                  )}
                >
                  Yearly
                </button>
              </div>
            </div>

            <Button
              onClick={handleAddSubscription}
              disabled={!name.trim() || !amount || isSubmitting}
              className="w-full"
            >
              {isSubmitting ? 'Adding...' : 'Add Subscription'}
            </Button>
          </div>
        )}

        {/* Subscriptions List */}
        <div className="space-y-2">
          {subscriptions.length === 0 ? (
            <p className="text-center text-muted-foreground py-4 text-sm">
              No subscriptions yet. Add your first one!
            </p>
          ) : (
            subscriptions.map((sub) => (
              <div
                key={sub.id}
                className={cn(
                  'flex items-center justify-between p-3 rounded-lg border transition-colors',
                  sub.is_active
                    ? 'bg-card border-border'
                    : 'bg-muted/50 border-muted opacity-60'
                )}
              >
                <div className="flex-1">
                  <p className={cn('font-medium', !sub.is_active && 'line-through text-muted-foreground')}>
                    {sub.name}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    ${sub.amount.toFixed(2)}/{sub.billing_cycle === 'monthly' ? 'mo' : 'yr'}
                    {sub.billing_cycle === 'yearly' && (
                      <span className="ml-1">
                        (${(sub.amount / 12).toFixed(2)}/mo)
                      </span>
                    )}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleToggleActive(sub.id, sub.is_active)}
                    title={sub.is_active ? 'Pause subscription' : 'Resume subscription'}
                  >
                    <RefreshCw className={cn('h-4 w-4', sub.is_active ? 'text-primary' : 'text-muted-foreground')} />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(sub.id)}
                    className="text-destructive hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  )
}
