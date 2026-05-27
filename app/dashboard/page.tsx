import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { DashboardHeader } from '@/components/dashboard-header'
import { ExpenseTracker } from '@/components/expense-tracker'
import { IncomeTracker } from '@/components/income-tracker'
import { SubscriptionTracker } from '@/components/subscription-tracker'
import { DailyReportNotification } from '@/components/daily-report-notification'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    redirect('/auth/login')
  }

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader email={user.email} />
      <main className="max-w-2xl mx-auto pb-8 space-y-6">
        <ExpenseTracker userId={user.id} />
        <div className="px-4 space-y-6">
          <IncomeTracker userId={user.id} />
          <SubscriptionTracker userId={user.id} />
        </div>
      </main>
      <DailyReportNotification userId={user.id} />
    </div>
  )
}
