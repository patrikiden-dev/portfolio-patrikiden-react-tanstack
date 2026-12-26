/**
 * Applies the saved theme before first paint to avoid a flash of light mode.
 * Rendered as an inline script in the document head, so it must stay plain JavaScript.
 */
export const themeScript = `
try {
  if (localStorage.getItem("theme") === "dark") {
    document.documentElement.classList.add("dark");
  }
} catch {}
`
