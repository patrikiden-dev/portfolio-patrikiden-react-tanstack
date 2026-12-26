/**
 * Syncs the theme between tabs.
 */
export function initThemeSync(): () => void {
    function handleStorageChange(event: StorageEvent) {
        if (event.key !== 'theme') return

        const theme = event.newValue

        if (theme !== 'light' && theme !== 'dark') return

        document.documentElement.classList.toggle(
            'dark',
            theme === 'dark'
        )
    }

    window.addEventListener('storage', handleStorageChange)

    return () => {
        window.removeEventListener('storage', handleStorageChange)
    }
}