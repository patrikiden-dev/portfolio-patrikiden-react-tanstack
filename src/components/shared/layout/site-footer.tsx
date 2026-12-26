import { SiteContainer } from './site-container'
import {Link} from "@tanstack/react-router";

export function SiteFooter() {
    return (
        <footer className="border-t text-sm">
            <SiteContainer>
                <div className="flex min-h-20 items-center justify-between gap-4 py-4">
                    <p className="text-muted-foreground">
                        {/* Logo */}
                        <Link to="/" className="text-sm font-bold font-mono pr-2">
                            <span className="text-primary">patrik</span>
                            <span className="text-foreground">iden</span>
                        </Link>
                        © {new Date().getFullYear()} Portfolio. All rights reserved.
                    </p>

                    <p className="text-sm text-muted-foreground">
                        Built with React & TypeScript
                    </p>
                </div>
            </SiteContainer>
        </footer>
    )
}