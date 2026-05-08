import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { DashboardHeader } from '@/components/dashboard-header'
import { ExpenseTracker } from '@/components/expense-tracker'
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
      <main className="max-w-2xl mx-auto pb-8">
        <ExpenseTracker userId={user.id} />
      </main>
      <DailyReportNotification userId={user.id} />
    </div>
  )
}
