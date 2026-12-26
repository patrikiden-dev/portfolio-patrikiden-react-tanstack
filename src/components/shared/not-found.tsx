import { Link } from '@tanstack/react-router'

export function NotFound() {
    return (
        <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-4 text-center">
            <h1 className="text-4xl font-bold">Page not found</h1>

            <Link to="/" className="text-primary underline underline-offset-4">
                Back to home
            </Link>
        </main>
    )
}
