import { createFileRoute } from '@tanstack/react-router'

function HomePage() {
    return (
        <section className="py-16">
            <h1 className="text-4xl font-bold">
                Welcome to my portfolio
            </h1>

            <p className="mt-4 text-muted-foreground">
                I'm a fullstack developer passionate about building
                modern web applications.
            </p>
        </section>
    )
}

export const Route = createFileRoute('/_site/')({
    component: HomePage,
})