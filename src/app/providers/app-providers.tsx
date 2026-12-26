import { useState, type PropsWithChildren } from 'react'
import {
    QueryClient,
    QueryClientProvider,
} from '@tanstack/react-query'

function createQueryClient() {
    return new QueryClient({
        defaultOptions: {
            queries: {
                staleTime: 1000 * 60,
                retry: 1,
                refetchOnWindowFocus: false,
            },
        },
    })
}

export function AppProviders({ children }: PropsWithChildren) {
    // Created per render tree, so the server never shares data between visitors.
    const [queryClient] = useState(createQueryClient)

    return (
        <QueryClientProvider client={queryClient}>
            {children}
        </QueryClientProvider>
    )
}
