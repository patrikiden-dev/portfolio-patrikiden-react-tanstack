import { ThemeToggle } from '@/components/shared/theme-toggle'

export function DashboardHeader() {
    return (
        <header className="flex h-16 items-center justify-between border-b px-6">

            <h1 className="text-lg font-semibold">
                Administration
            </h1>

            <div className="flex items-center gap-4">
        <span className="text-sm text-muted-foreground">
          Admin
        </span>
                <ThemeToggle />
            </div>

        </header>
    )
}