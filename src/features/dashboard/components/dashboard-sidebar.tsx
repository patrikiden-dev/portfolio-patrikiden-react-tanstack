import { Link } from '@tanstack/react-router'

import {
    LayoutDashboard,
    FolderKanban,
    FileText,
    Users,
} from 'lucide-react'

const navigation = [
    {
        label: 'Dashboard',
        to: '/admin/dashboard',
        icon: LayoutDashboard,
    },
    {
        label: 'Projects',
        to: '/admin/projects',
        icon: FolderKanban,
    },
    {
        label: 'Blog',
        to: '/admin/blog',
        icon: FileText,
    },
    {
        label: 'Users',
        to: '/admin/users',
        icon: Users,
    },
] as const

export function DashboardSidebar() {
    return (
        <aside className="hidden w-64 shrink-0 border-r bg-background md:block">

            <div className="flex h-16 items-center border-b px-6">
        <span className="text-lg font-bold">
          Admin Panel
        </span>
            </div>

            <nav className="space-y-1 p-4">

                {navigation.map((item) => {
                    const Icon = item.icon

                    return (
                        <Link
                            key={item.to}
                            to={item.to}
                            activeProps={{
                                className: 'bg-accent text-accent-foreground',
                            }}
                            inactiveProps={{
                                className: 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
                            }}
                            className="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium"
                        >
                            <Icon className="size-4" />
                            {item.label}
                        </Link>
                    )
                })}

            </nav>

        </aside>
    )
}