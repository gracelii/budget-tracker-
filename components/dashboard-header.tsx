'use client'

import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ThemePicker } from '@/components/theme-picker'

interface DashboardHeaderProps {
  email?: string
}

export function DashboardHeader({ email }: DashboardHeaderProps) {
  const router = useRouter()

  const handleSignOut = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/auth/login')
  }

  return (
    <header className="sticky top-0 z-10 bg-background border-b border-border">
      <div className="max-w-2xl mx-auto px-4 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-foreground">Budget Tracker</h1>
          {email && (
            <p className="text-xs text-muted-foreground truncate max-w-[200px]">{email}</p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <ThemePicker />
          <Button variant="outline" size="sm" asChild>
            <Link href="/dashboard/analytics">Analytics</Link>
          </Button>
          <Button variant="outline" size="sm" asChild>
            <Link href="/dashboard/history">History</Link>
          </Button>
          <Button variant="outline" size="sm" asChild>
            <Link href="/dashboard/reports">Reports</Link>
          </Button>
          <Button variant="ghost" size="sm" onClick={handleSignOut}>
            Sign Out
          </Button>
        </div>
      </div>
    </header>
  )
}
