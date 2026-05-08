'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { DailyReport, CATEGORIES } from '@/lib/types'
import { CategoryIcon } from './category-icon'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import Link from 'next/link'

interface DailyReportNotificationProps {
  userId: string
}

export function DailyReportNotification({ userId }: DailyReportNotificationProps) {
  const [report, setReport] = useState<DailyReport | null>(null)
  const [isVisible, setIsVisible] = useState(false)
  const [isDismissed, setIsDismissed] = useState(false)

  useEffect(() => {
    const checkForReport = async () => {
      // Check if we've already dismissed today's notification
      const dismissedDate = localStorage.getItem('dismissedReportDate')
      const today = new Date().toISOString().split('T')[0]
      
      if (dismissedDate === today) {
        return
      }

      const supabase = createClient()
      const yesterday = new Date()
      yesterday.setDate(yesterday.getDate() - 1)
      const yesterdayDate = yesterday.toISOString().split('T')[0]

      const { data } = await supabase
        .from('daily_reports')
        .select('*')
        .eq('user_id', userId)
        .eq('report_date', yesterdayDate)
        .single()

      if (data) {
        setReport(data)
        // Only show if it's a new report (created within last hour) or hasn't been seen
        const reportCreated = new Date(data.created_at)
        const hourAgo = new Date(Date.now() - 60 * 60 * 1000)
        
        if (reportCreated > hourAgo || !localStorage.getItem(`seenReport_${data.id}`)) {
          setIsVisible(true)
        }
      }
    }

    checkForReport()
  }, [userId])

  const handleDismiss = () => {
    setIsDismissed(true)
    if (report) {
      localStorage.setItem(`seenReport_${report.id}`, 'true')
      localStorage.setItem('dismissedReportDate', new Date().toISOString().split('T')[0])
    }
    setTimeout(() => setIsVisible(false), 300)
  }

  if (!isVisible || !report) return null

  const categoryData = [
    { ...CATEGORIES[0], total: Number(report.food_total) },
    { ...CATEGORIES[1], total: Number(report.transportation_total) },
    { ...CATEGORIES[2], total: Number(report.clothes_total) },
    { ...CATEGORIES[3], total: Number(report.other_total) },
  ].filter((c) => c.total > 0)

  return (
    <div
      className={cn(
        'fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/50 transition-opacity duration-300',
        isDismissed ? 'opacity-0' : 'opacity-100'
      )}
    >
      <div
        className={cn(
          'w-full max-w-md bg-card rounded-2xl shadow-xl border border-border transition-transform duration-300',
          isDismissed ? 'translate-y-full sm:scale-95' : 'translate-y-0 sm:scale-100'
        )}
      >
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-foreground">{"Yesterday's Spending Report"}</h3>
            <button
              onClick={handleDismiss}
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="text-4xl font-bold text-foreground mb-6">
            ${Number(report.total_spent).toFixed(2)}
          </div>

          <div className="space-y-3 mb-6">
            {categoryData.map((cat) => (
              <div key={cat.id} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className={cn('p-1.5 rounded-md', cat.bgColor)}>
                    <div className={cat.color}>
                      <CategoryIcon category={cat.id} className="w-4 h-4" />
                    </div>
                  </div>
                  <span className="text-sm font-medium text-foreground">{cat.label}</span>
                </div>
                <span className="text-sm font-semibold text-foreground">
                  ${cat.total.toFixed(2)}
                </span>
              </div>
            ))}
          </div>

          <div className="flex gap-3">
            <Button variant="outline" className="flex-1" onClick={handleDismiss}>
              Dismiss
            </Button>
            <Button className="flex-1" asChild>
              <Link href="/dashboard/reports">View All Reports</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
