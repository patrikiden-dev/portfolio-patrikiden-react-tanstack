import { createAuthClient } from '@neon/auth'
import { BetterAuthReactAdapter } from '@neon/auth/react/adapters'

/**
 * Auth client for the admin panel.
 *
 * authClient.signIn.email()
 * authClient.signUp.email()
 * authClient.signOut()
 * authClient.getSession()
 * authClient.useSession()
 */
export const authClient = createAuthClient(
    import.meta.env.VITE_NEON_AUTH_URL,
    {
        adapter: BetterAuthReactAdapter({
            fetchOptions: {
                credentials: 'include',
            },
        }),
    },
)