import { useEffect, type PropsWithChildren } from 'react'
import {
    createRootRoute,
    HeadContent,
    Outlet,
    Scripts,
} from '@tanstack/react-router'

import { AppProviders } from '@/app/providers/app-providers'
import { NotFound } from '@/components/shared/not-found'
import { themeScript } from '@/lib/theme-script'
import { initThemeSync } from '@/lib/theme-sync'
import appCss from '@/styles/index.css?url'

function RootDocument({ children }: PropsWithChildren) {
    return (
        // The theme script may add a class before React hydrates.
        <html lang="en" suppressHydrationWarning>
            <head>
                <script dangerouslySetInnerHTML={{ __html: themeScript }} />
                <HeadContent />
            </head>
            <body>
                {children}
                <Scripts />
            </body>
        </html>
    )
}

function RootLayout() {
    useEffect(() => initThemeSync(), [])

    return (
        <AppProviders>
            <Outlet />
        </AppProviders>
    )
}

export const Route = createRootRoute({
    head: () => ({
        meta: [
            { charSet: 'utf-8' },
            { name: 'viewport', content: 'width=device-width, initial-scale=1.0' },
            { title: 'portfolio | patrikiden' },
            { name: 'apple-mobile-web-app-title', content: 'patrikiden.se' },
        ],
        links: [
            { rel: 'stylesheet', href: appCss },
            { rel: 'icon', type: 'image/png', href: '/favicon-96x96.png', sizes: '96x96' },
            { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
            { rel: 'shortcut icon', href: '/favicon.ico' },
            { rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon.png' },
            { rel: 'manifest', href: '/site.webmanifest' },
        ],
    }),
    shellComponent: RootDocument,
    component: RootLayout,
    notFoundComponent: NotFound,
})
