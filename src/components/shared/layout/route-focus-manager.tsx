import { useEffect, useRef } from 'react'
import { useRouterState } from '@tanstack/react-router'

/**
 * Handle focus after route changes
 *
 * - TanStack Router navigates to /projects.
 * - The new page renders.
 * - Keyboard focus moves to <main>.
 * - Screen reader users can begin exploring the new page instead of remaining in the navigation.
 *
 */
export function RouteFocusManager() {

    const pathname = useRouterState({
        select: (state) => state.location.pathname,
    })

    const previousPathname = useRef(pathname)

    useEffect(() => {
        if (previousPathname.current === pathname) {
            return
        }

        previousPathname.current = pathname

        document.getElementById('main-content')?.focus({
            preventScroll: true,
        })
    }, [pathname])

    return null
}