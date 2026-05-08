'use client'

import { DailyReport, CATEGORIES } from '@/lib/types'
import { CategoryIcon } from './category-icon'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'

interface DailyReportCardProps {
  report: DailyReport
}

export function DailyReportCard({ report }: DailyReportCardProps) {
  const date = new Date(report.report_date)
  const formattedDate = date.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  const categoryData = [
    { ...CATEGORIES[0], total: Number(report.food_total) },
    { ...CATEGORIES[1], total: Number(report.transportation_total) },
    { ...CATEGORIES[2], total: Number(report.clothes_total) },
    { ...CATEGORIES[3], total: Number(report.other_total) },
  ]

  const maxTotal = Math.max(...categoryData.map((c) => c.total), 1)

  return (
    <Card className="border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg font-medium text-foreground">{formattedDate}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-bold text-foreground mb-6">
          ${Number(report.total_spent).toFixed(2)}
        </div>

        <div className="space-y-4">
          {categoryData.map((cat) => (
            <div key={cat.id} className="space-y-1">
              <div className="flex items-center justify-between">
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
              <div className="h-2 bg-secondary rounded-full overflow-hidden">
                <div
                  className={cn('h-full rounded-full transition-all', cat.bgColor.replace('100', '400'))}
                  style={{ width: `${(cat.total / maxTotal) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>

        {report.email_sent && (
          <div className="mt-4 pt-4 border-t border-border">
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M20 6L9 17l-5-5" />
              </svg>
              Email report sent
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
