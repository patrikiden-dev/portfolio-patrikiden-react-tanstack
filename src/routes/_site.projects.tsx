import { createFileRoute } from '@tanstack/react-router'

function ProjectsPage() {
    return (
        <section className="py-16">
            <h1 className="text-4xl font-bold">Projects</h1>

            <p className="mt-4 text-muted-foreground">Coming soon.</p>
        </section>
    )
}

export const Route = createFileRoute('/_site/projects')({
    component: ProjectsPage,
})
