import {
    createFileRoute,
    Outlet,
} from '@tanstack/react-router'

import { SiteHeader } from '@/components/shared/layout/site-header'
import { SiteFooter } from '@/components/shared/layout/site-footer'
import { SiteContainer } from '@/components/shared/layout/site-container'
import { SkipLink } from '@/components/shared/layout/skip-link'
import { RouteFocusManager } from '@/components/shared/layout/route-focus-manager'

function SiteLayout() {
    return (
        <div className="flex min-h-screen flex-col">

            <SkipLink />

            <RouteFocusManager />

            <SiteHeader />

            <main
                id="main-content"
                tabIndex={-1}
                className="w-full flex-1"
            >
                <SiteContainer>
                    <Outlet />
                </SiteContainer>
            </main>

            <SiteFooter />

        </div>
    )
}

export const Route = createFileRoute('/_site')({
    component: SiteLayout,
})