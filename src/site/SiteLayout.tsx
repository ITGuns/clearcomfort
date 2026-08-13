import { Outlet } from 'react-router-dom'
import { Navbar } from './components/Navbar'
import { Footer } from './components/Footer'
import { MobileCtaBar } from './components/MobileCtaBar'
import { AssistantWidget } from './components/AssistantWidget'
import { Loader } from './components/Loader'

export function SiteLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <Loader />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-[70] focus:rounded-lg focus:bg-brand-700 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>
      <Navbar />
      <main id="main" className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <MobileCtaBar />
      <AssistantWidget />
    </div>
  )
}
