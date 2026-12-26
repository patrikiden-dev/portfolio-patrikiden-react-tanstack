import {
    createFileRoute,
    Outlet,
    redirect,
} from '@tanstack/react-router'

import { DashboardHeader, DashboardSidebar } from '@/features/dashboard'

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
    beforeLoad: async () => {
        const { authClient } = await import('@/lib/auth/auth-client')

        // Check Neon Auth session
        const { data } = await authClient.getSession()

        if (!data?.user) {
            throw redirect({
                to: '/login',
            })
        }

        // Verify admin permissions using your backend
        // The backend must independently verify the Neon session.
        const response = await fetch('/api/admin/me', {
            credentials: 'include',
        })

        if (!response.ok) {
            throw redirect({
                to: '/',
            })
        }

        const admin = await response.json()

        if (!admin.isAdmin) {
            throw redirect({
                to: '/',
            })
        }
    },

    component: AdminLayout,
})