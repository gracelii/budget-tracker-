import { DailyReport, CATEGORIES } from './types'

export function generateDailyReportEmail(report: DailyReport): string {
  const date = new Date(report.report_date)
  const formattedDate = date.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  const categoryData = [
    { label: 'Food', total: Number(report.food_total), color: '#ea580c' },
    { label: 'Transportation', total: Number(report.transportation_total), color: '#2563eb' },
    { label: 'Clothes', total: Number(report.clothes_total), color: '#db2777' },
    { label: 'Other', total: Number(report.other_total), color: '#4b5563' },
  ].filter((c) => c.total > 0)

  const totalSpent = Number(report.total_spent)

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Daily Spending Report</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f4f4f5;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width: 600px; margin: 0 auto; padding: 20px;">
    <tr>
      <td style="padding: 40px 30px; background-color: #ffffff; border-radius: 16px;">
        <!-- Header -->
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
          <tr>
            <td style="text-align: center; padding-bottom: 30px;">
              <div style="width: 60px; height: 60px; background-color: #18181b; border-radius: 12px; margin: 0 auto 16px; display: inline-flex; align-items: center; justify-content: center;">
                <span style="color: #ffffff; font-size: 24px; font-weight: bold;">$</span>
              </div>
              <h1 style="margin: 0; font-size: 24px; font-weight: 700; color: #18181b;">Daily Spending Report</h1>
              <p style="margin: 8px 0 0; font-size: 14px; color: #71717a;">${formattedDate}</p>
            </td>
          </tr>
        </table>

        <!-- Total -->
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
          <tr>
            <td style="text-align: center; padding: 30px 0; background-color: #f4f4f5; border-radius: 12px;">
              <p style="margin: 0 0 8px; font-size: 14px; color: #71717a; text-transform: uppercase; letter-spacing: 0.5px;">Total Spent</p>
              <p style="margin: 0; font-size: 48px; font-weight: 700; color: #18181b;">$${totalSpent.toFixed(2)}</p>
            </td>
          </tr>
        </table>

        <!-- Categories -->
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top: 30px;">
          <tr>
            <td>
              <h2 style="margin: 0 0 16px; font-size: 16px; font-weight: 600; color: #18181b;">Breakdown by Category</h2>
            </td>
          </tr>
          ${categoryData.map((cat) => `
          <tr>
            <td style="padding: 12px 0; border-bottom: 1px solid #e4e4e7;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td style="width: 40px;">
                    <div style="width: 36px; height: 36px; background-color: ${cat.color}20; border-radius: 8px; text-align: center; line-height: 36px;">
                      <span style="color: ${cat.color}; font-size: 16px;">●</span>
                    </div>
                  </td>
                  <td style="padding-left: 12px;">
                    <p style="margin: 0; font-size: 14px; font-weight: 500; color: #18181b;">${cat.label}</p>
                  </td>
                  <td style="text-align: right;">
                    <p style="margin: 0; font-size: 16px; font-weight: 600; color: #18181b;">$${cat.total.toFixed(2)}</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          `).join('')}
        </table>

        <!-- Footer -->
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top: 40px;">
          <tr>
            <td style="text-align: center; padding-top: 20px; border-top: 1px solid #e4e4e7;">
              <p style="margin: 0; font-size: 12px; color: #a1a1aa;">
                This is your daily spending report from Budget Tracker.
              </p>
              <p style="margin: 8px 0 0; font-size: 12px; color: #a1a1aa;">
                Keep tracking your expenses to stay on budget!
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`
}
