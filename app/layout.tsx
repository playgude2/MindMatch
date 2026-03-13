import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'MindMatch — AI-Powered Gaming Platform',
  description: 'Play classic and logic games against immersive AI characters powered by Claude.',
}

// Inject theme before first paint to prevent flash-of-wrong-theme
function ThemeScript() {
  const script = `(function(){var t=localStorage.getItem('mindmatch-theme')||'light';document.documentElement.setAttribute('data-theme',t);})();`
  return <script dangerouslySetInnerHTML={{ __html: script }} />
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body className="antialiased">
        {children}
      </body>
    </html>
  )
}
