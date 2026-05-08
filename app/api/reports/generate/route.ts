import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function POST() {
  try {
    const supabase = await createClient()
    
    // Get the current user
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get today's date at midnight
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const reportDate = today.toISOString().split('T')[0]

    // Get all expenses for today
    const { data: expenses, error: expensesError } = await supabase
      .from('expenses')
      .select('*')
      .eq('user_id', user.id)
      .gte('created_at', today.toISOString())
      .lt('created_at', new Date(today.getTime() + 24 * 60 * 60 * 1000).toISOString())

    if (expensesError) {
      return NextResponse.json({ error: 'Failed to fetch expenses' }, { status: 500 })
    }

    if (!expenses || expenses.length === 0) {
      return NextResponse.json({ message: 'No expenses to report' }, { status: 200 })
    }

    // Calculate totals
    const totals = expenses.reduce(
      (acc, exp) => {
        const amount = Number(exp.amount)
        acc.total_spent += amount
        acc[`${exp.category}_total` as keyof typeof acc] += amount
        return acc
      },
      {
        total_spent: 0,
        food_total: 0,
        transportation_total: 0,
        clothes_total: 0,
        other_total: 0,
      }
    )

    // Upsert the daily report
    const { data: report, error: reportError } = await supabase
      .from('daily_reports')
      .upsert(
        {
          user_id: user.id,
          report_date: reportDate,
          ...totals,
        },
        {
          onConflict: 'user_id,report_date',
        }
      )
      .select()
      .single()

    if (reportError) {
      return NextResponse.json({ error: 'Failed to create report' }, { status: 500 })
    }

    return NextResponse.json({ report })
  } catch (error) {
    console.error('Error generating report:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
