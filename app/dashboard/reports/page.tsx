import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { DashboardHeader } from '@/components/dashboard-header'
import { DailyReportCard } from '@/components/daily-report-card'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { DailyReport } from '@/lib/types'

export default async function ReportsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    redirect('/auth/login')
  }

  const { data: reports } = await supabase
    .from('daily_reports')
    .select('*')
    .eq('user_id', user.id)
    .order('report_date', { ascending: false })
    .limit(30)

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader email={user.email} />
      <main className="max-w-2xl mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-foreground">Daily Reports</h2>
            <p className="text-muted-foreground">Your spending history</p>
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

        {reports && reports.length > 0 ? (
          <div className="space-y-4">
            {(reports as DailyReport[]).map((report) => (
              <DailyReportCard key={report.id} report={report} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="w-16 h-16 rounded-2xl bg-secondary flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-muted-foreground" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="16" x2="8" y1="13" y2="13" />
                <line x1="16" x2="8" y1="17" y2="17" />
                <line x1="10" x2="8" y1="9" y2="9" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">No reports yet</h3>
            <p className="text-muted-foreground mb-4">
              Daily reports are generated at the end of each day when you have expenses.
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
