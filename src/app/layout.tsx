import "./globals.css";

/// Root layout — provides <html>/<body> shell.
/// [locale]/layout.tsx adds Header/Footer/scripts and sets lang/dir dynamically.
/// For SSG, each locale page gets its own <html lang="xx"> from [locale]/layout.tsx.
/// The root layout's <html> is only used for the root "/" redirect page.
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" dir="ltr" className="h-full antialiased" suppressHydrationWarning>
      <head>
        {/* Prevent FOUC — apply dark class before paint */}
        <script dangerouslySetInnerHTML={{ __html: `(function(){try{var t=localStorage.getItem('theme');if(t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme:dark)').matches)){document.documentElement.classList.add('dark')}}catch(e){}})()` }} />
      </head>
      <body className="flex min-h-full flex-col bg-white text-gray-900 dark:bg-gray-950 dark:text-gray-100">
        {children}
      </body>
    </html>
  );
}
