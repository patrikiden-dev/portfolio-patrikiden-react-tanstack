import { Link } from '@tanstack/react-router'

import { ThemeToggle } from '@/components/shared/theme-toggle'
import { MobileNavigation } from './mobile-navigation'
import { SiteContainer } from './site-container'

const navigation = [
    { label: 'Home', to: '/' },
    { label: 'Projects', to: '/projects' },
    { label: 'Blog', to: '/blog' },
    { label: 'Bio', to: '/bio' },
    { label: 'Contact', to: '/contact' },
] as const

export function SiteHeader() {
    return (
        <header className="border-b">
            <SiteContainer>
                <div className="flex h-16 items-center justify-between">
                    {/* Logo */}
                    <Link
                        to="/"
                        className="font-mono text-xl font-bold"
                    >
                        <span className="text-primary">
                            patrik
                        </span>
                        <span className="text-foreground">
                            iden
                        </span>
                    </Link>

                    {/* Desktop Navigation */}
                    <nav
                        aria-label="Main navigation"
                        className="hidden items-center gap-6 text-sm md:flex"
                    >
                        {navigation.map((item) => (
                            <Link
                                key={item.to}
                                to={item.to}
                                activeOptions={{ exact: true }}
                                activeProps={{
                                    className:
                                        'text-foreground underline decoration-primary decoration-2 underline-offset-8',
                                }}
                                inactiveProps={{
                                    className:
                                        'text-muted-foreground hover:text-foreground',
                                }}
                            >
                                {item.label}
                            </Link>
                        ))}

                        <ThemeToggle />
                    </nav>

                    {/* Mobile Navigation */}
                    <div className="md:hidden">
                        <MobileNavigation navigation={navigation} />
                    </div>
                </div>
            </SiteContainer>
        </header>
    )
}
/*
        <header  className="border-b">
            <SiteContainer>
                <div className="flex h-16 items-center justify-between">

<Link to="/" className="text-xl font-bold font-mono">
    <span className="text-primary">patrik</span>
    <span className="text-foreground">iden</span>
</Link>


<nav className="flex items-center gap-6 text-sm">
    {navigation.map((item) => (
        <Link
            key={item.to}
            to={item.to}
            activeOptions={{ exact: true }}
            activeProps={{
                className: 'text-foreground underline decoration-primary decoration-2 underline-offset-20',
            }}
            inactiveProps={{
                className: 'text-muted-foreground hover:text-foreground',
            }}
        >
            {item.label}
        </Link>
    ))}
    <ThemeToggle />
</nav>

</div>
</SiteContainer>
</header>
 */