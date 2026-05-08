import { createClient as createSupabaseAdmin } from '@supabase/supabase-js'
import { Resend } from 'resend'
import { NextRequest, NextResponse } from 'next/server'
import { generateDailyReportEmail } from '@/lib/email-template'
import { DailyReport } from '@/lib/types'

const resend = new Resend(process.env.RESEND_API_KEY)

export async function GET(request: NextRequest) {
  // Verify cron secret (optional but recommended for security)
  const authHeader = request.headers.get('authorization')
  if (process.env.CRON_SECRET && authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    // Create admin client to access all users' data
    const supabase = createSupabaseAdmin(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    // Get yesterday's date
    const yesterday = new Date()
    yesterday.setDate(yesterday.getDate() - 1)
    const yesterdayDate = yesterday.toISOString().split('T')[0]
    
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    // Get all users who have expenses from yesterday
    const { data: expenses, error: expensesError } = await supabase
      .from('expenses')
      .select('user_id')
      .gte('created_at', yesterday.toISOString().split('T')[0])
      .lt('created_at', today.toISOString().split('T')[0])

    if (expensesError) {
      console.error('Error fetching expenses:', expensesError)
      return NextResponse.json({ error: 'Failed to fetch expenses' }, { status: 500 })
    }

    // Get unique user IDs
    const userIds = [...new Set(expenses?.map((e) => e.user_id) || [])]

    if (userIds.length === 0) {
      return NextResponse.json({ message: 'No users with expenses yesterday' })
    }

    const results = []

    for (const userId of userIds) {
      try {
        // Get all expenses for this user from yesterday
        const { data: userExpenses } = await supabase
          .from('expenses')
          .select('*')
          .eq('user_id', userId)
          .gte('created_at', `${yesterdayDate}T00:00:00`)
          .lt('created_at', `${today.toISOString().split('T')[0]}T00:00:00`)

        if (!userExpenses || userExpenses.length === 0) continue

        // Calculate totals
        const totals = userExpenses.reduce(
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
              user_id: userId,
              report_date: yesterdayDate,
              ...totals,
              email_sent: false,
            },
            { onConflict: 'user_id,report_date' }
          )
          .select()
          .single()

        if (reportError) {
          console.error(`Error creating report for user ${userId}:`, reportError)
          continue
        }

        // Get user email from auth.users
        const { data: userData } = await supabase.auth.admin.getUserById(userId)
        
        if (!userData?.user?.email) {
          console.error(`No email found for user ${userId}`)
          continue
        }

        // Send email
        if (process.env.RESEND_API_KEY) {
          const emailHtml = generateDailyReportEmail(report as DailyReport)
          
          const { error: emailError } = await resend.emails.send({
            from: process.env.RESEND_FROM_EMAIL || 'Budget Tracker <onboarding@resend.dev>',
            to: userData.user.email,
            subject: `Your Daily Spending Report - $${totals.total_spent.toFixed(2)}`,
            html: emailHtml,
          })

          if (emailError) {
            console.error(`Error sending email to ${userData.user.email}:`, emailError)
          } else {
            // Mark email as sent
            await supabase
              .from('daily_reports')
              .update({ email_sent: true })
              .eq('id', report.id)
            
            results.push({ userId, email: userData.user.email, status: 'sent' })
          }
        } else {
          results.push({ userId, status: 'skipped - no RESEND_API_KEY' })
        }
      } catch (err) {
        console.error(`Error processing user ${userId}:`, err)
        results.push({ userId, status: 'error' })
      }
    }

    return NextResponse.json({ 
      message: 'Daily reports generated',
      processed: results.length,
      results 
    })
  } catch (error) {
    console.error('Cron job error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
