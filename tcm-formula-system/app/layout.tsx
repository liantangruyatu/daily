import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: '中药方剂配伍平台',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
