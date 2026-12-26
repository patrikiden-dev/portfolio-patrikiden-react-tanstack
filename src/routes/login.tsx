import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'

import { requireLocalDev } from '@/lib/require-local-dev'

function LoginPage() {
    const navigate = useNavigate()

    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState<string | null>(null)
    const [isLoading, setIsLoading] = useState(false)

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault()

        // Lets production builds drop the auth client until step 2 adds real sign-in.
        if (!import.meta.env.DEV) return

        setError(null)
        setIsLoading(true)

        try {
            // Loaded on demand: the auth package cannot be imported while a Worker starts.
            const { authClient } = await import('@/lib/auth/auth-client')

            await authClient.signIn.email({
                email,
                password,
            })

            await navigate({
                to: '/admin',
            })
        } catch {
            setError('Invalid email or password.')
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <main className="flex min-h-screen items-center justify-center p-4">
            <form
                onSubmit={handleSubmit}
                className="w-full max-w-sm space-y-4"
            >
                <div>
                    <h1 className="text-2xl font-bold">
                        Admin login
                    </h1>

                    <p className="text-sm text-muted-foreground">
                        Sign in to manage your portfolio.
                    </p>
                </div>

                <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email"
                    required
                    className="w-full rounded-md border p-2"
                />

                <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Password"
                    required
                    className="w-full rounded-md border p-2"
                />

                {error && (
                    <p className="text-sm text-destructive">
                        {error}
                    </p>
                )}

                <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full rounded-md bg-primary p-2 text-primary-foreground disabled:opacity-50"
                >
                    {isLoading ? 'Signing in...' : 'Sign in'}
                </button>
            </form>
        </main>
    )
}

export const Route = createFileRoute('/login')({
    beforeLoad: requireLocalDev,
    component: LoginPage,
})