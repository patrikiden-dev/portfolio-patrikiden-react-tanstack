import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { Menu } from 'lucide-react'

import { Button } from '@/components/ui/button'
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet'

import { ThemeToggle } from '@/components/shared/theme-toggle'

type NavigationItem = {
    label: string
    to: string
}

type MobileNavigationProps = {
    navigation: readonly NavigationItem[]
}

export function MobileNavigation({
                                     navigation,
                                 }: MobileNavigationProps) {

    const [open, setOpen] = useState(false)

    return (
        <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
                render={
                    <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Open navigation menu"
                    />
                }
            >
                <Menu className="size-5" />
            </SheetTrigger>

            <SheetContent side="right" className="w-72">
                <SheetHeader>
                    <SheetTitle>Navigation</SheetTitle>
                    <SheetDescription className="sr-only">
                        Navigate between pages
                    </SheetDescription>
                </SheetHeader>

                <nav
                    aria-label="Mobile navigation"
                    className="flex flex-col gap-2 px-4"
                >
                    {navigation.map((item) => (
                        <Link
                            key={item.to}
                            to={item.to}
                            activeOptions={{ exact: true }}
                            onClick={() => setOpen(false)}
                            className="rounded-md px-3 py-2 text-base transition-colors"
                            activeProps={{
                                className:
                                    'text-primary font-medium',
                            }}
                            inactiveProps={{
                                className:
                                    'text-muted-foreground hover:text-foreground',
                            }}
                        >
                            {item.label}
                        </Link>
                    ))}
                </nav>

                <div className="mt-auto border-t p-4">
                    <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">
                            Theme
                        </span>

                        <ThemeToggle />
                    </div>
                </div>
            </SheetContent>
        </Sheet>
    )
}