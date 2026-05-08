'use client'

import { useTheme, ColorScheme } from '@/lib/theme-context'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

const themes: { id: ColorScheme; name: string; preview: string[] }[] = [
  { id: 'default', name: 'Default', preview: ['#171717', '#f5f5f5', '#404040'] },
  { id: 'pink', name: 'Hot Pink', preview: ['#ff1493', '#ffe4ec', '#ff69b4'] },
  { id: 'midnight', name: 'Midnight', preview: ['#0f172a', '#f8fafc', '#1e293b'] },
  { id: 'ocean', name: 'Ocean', preview: ['#0891b2', '#ecfeff', '#0e7490'] },
  { id: 'forest', name: 'Forest', preview: ['#15803d', '#f0fdf4', '#166534'] },
]

export function ThemePicker() {
  const { colorScheme, setColorScheme } = useTheme()

  const currentTheme = themes.find(t => t.id === colorScheme) || themes[0]

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <div className="flex gap-0.5">
            {currentTheme.preview.map((color, i) => (
              <div
                key={i}
                className="w-3 h-3 rounded-full border border-border/50"
                style={{ backgroundColor: color }}
              />
            ))}
          </div>
          <span className="sr-only md:not-sr-only">Theme</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        {themes.map((theme) => (
          <DropdownMenuItem
            key={theme.id}
            onClick={() => setColorScheme(theme.id)}
            className="flex items-center justify-between cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="flex gap-0.5">
                {theme.preview.map((color, i) => (
                  <div
                    key={i}
                    className="w-3 h-3 rounded-full border border-border/50"
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
              <span>{theme.name}</span>
            </div>
            {colorScheme === theme.id && (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="text-primary"
              >
                <polyline points="20 6 9 17 4 12" />
              </svg>
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
