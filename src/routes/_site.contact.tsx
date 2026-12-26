import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_site/contact')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/_site/contact"!</div>
}
