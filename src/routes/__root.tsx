import {
    createRootRoute,
    Outlet,
} from '@tanstack/react-router'

import { AppProviders } from '@/app/providers/app-providers'

function RootLayout() {
    return (
        <AppProviders>
            <Outlet />
        </AppProviders>
    )
}

export const Route = createRootRoute({
    component: RootLayout,
})