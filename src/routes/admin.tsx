import { createFileRoute, Outlet } from '@tanstack/react-router'

import { DashboardHeader, DashboardSidebar } from '@/features/dashboard'
import { requireLocalDev } from '@/lib/require-local-dev'

function AdminLayout() {
    return (
        <div className="flex min-h-screen">
            <DashboardSidebar />

            <div className="flex min-w-0 flex-1 flex-col">
                <DashboardHeader />

                <main className="flex-1 bg-muted/40 p-6">
                    <Outlet />
                </main>
            </div>
        </div>
    )
}

export const Route = createFileRoute('/admin')({
    beforeLoad: requireLocalDev,
    component: AdminLayout,
})
