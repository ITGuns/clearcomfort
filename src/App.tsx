import { Suspense, lazy, useEffect } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { SiteLayout } from './site/SiteLayout'
import { SERVICES } from './lib/content/services'
import { CITIES } from './lib/content/cities'
import { POSTS } from './lib/content/posts'
import { ToastProvider } from './components/ui/Toast'
import Home from './site/pages/Home'
import About from './site/pages/About'
import ServicePage from './site/pages/ServicePage'
import Reviews from './site/pages/Reviews'
import FaqPage from './site/pages/FaqPage'
import Contact from './site/pages/Contact'
import ServiceAreas from './site/pages/ServiceAreas'
import CityPage from './site/pages/CityPage'
import Blog from './site/pages/Blog'
import PostPage from './site/pages/PostPage'
import Terms from './site/pages/Terms'
import NotFound from './site/pages/NotFound'
import Privacy from './site/pages/Privacy'
import ThankYou from './site/pages/ThankYou'
import { ADMIN_ENABLED } from './lib/config'

const AdminApp = lazy(() => import('./admin/AdminApp'))

function ScrollToTop() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) {
      // getElementById (not querySelector) — arbitrary hashes like '#/faq' or
      // '#1' are not valid CSS selectors and would throw.
      document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView()
    } else {
      // Instant (not smooth) — route changes should never animate the scroll.
      window.scrollTo({ top: 0, behavior: 'instant' })
    }
  }, [pathname, hash])
  return null
}

export default function App() {
  return (
    <ToastProvider>
      <ScrollToTop />
      <Routes>
        <Route element={<SiteLayout />}>
          <Route index element={<Home />} />
          <Route path="about-us" element={<About />} />
          {SERVICES.map((s) => (
            <Route key={s.slug} path={s.slug} element={<ServicePage slug={s.slug} />} />
          ))}
          <Route path="testimonials" element={<Reviews />} />
          <Route path="faq" element={<FaqPage />} />
          <Route path="contact-us" element={<Contact />} />
          <Route path="service-areas" element={<ServiceAreas />} />
          {CITIES.map((c) => (
            <Route key={c.slug} path={c.slug} element={<CityPage slug={c.slug} />} />
          ))}
          <Route path="blog" element={<Blog />} />
          {POSTS.map((p) => (
            <Route key={p.slug} path={p.slug} element={<PostPage slug={p.slug} />} />
          ))}
          <Route path="terms---conditions" element={<Terms />} />
          <Route path="privacy-policy" element={<Privacy />} />
          {/* Legacy URLs from the previous site — kept alive so existing links,
              bookmarks and search results don't land on a 404. */}
          <Route path="thank-you" element={<ThankYou />} />
          <Route path="sitemap" element={<Navigate to="/service-areas" replace />} />
          <Route path="*" element={<NotFound />} />
        </Route>
        {/* The staff dashboard is a local-only prototype behind a client-side
            password, so it is left out of production builds unless explicitly
            enabled with VITE_ENABLE_ADMIN=true. Always available in dev. */}
        {ADMIN_ENABLED && (
          <Route
            path="/admin/*"
            element={
              <Suspense
                fallback={
                  <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm text-slate-500">
                    Loading dashboard…
                  </div>
                }
              >
                <AdminApp />
              </Suspense>
            }
          />
        )}
      </Routes>
    </ToastProvider>
  )
}
