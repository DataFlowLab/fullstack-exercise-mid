import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Tasks',
  description: 'A small task list',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <main id="quenby-root" className="container">{children}</main>
      </body>
    </html>
  )
}
