import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_site/projects')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/_site/projects"!</div>
}
