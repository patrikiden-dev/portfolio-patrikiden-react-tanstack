import { notFound } from '@tanstack/react-router'

/**
 * Keeps unfinished private pages off the public site.
 * Step 2 replaces this with a real admin check on the server.
 */
export function requireLocalDev(): void {
    if (import.meta.env.PROD) {
        throw notFound()
    }
}
