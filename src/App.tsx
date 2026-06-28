import { Suspense, lazy } from 'react'
import { HashRouter, Routes, Route } from 'react-router-dom'
import { AppShell, EmptyState, ErrorBoundary } from '@/components'

const Home       = lazy(() => import('@/pages/Home'))
const Practice   = lazy(() => import('@/pages/Practice'))
const Exam       = lazy(() => import('@/pages/Exam'))
const ExamResult = lazy(() => import('@/pages/ExamResult'))
const Review     = lazy(() => import('@/pages/Review'))
const Dashboard  = lazy(() => import('@/pages/Dashboard'))
const NotFound   = lazy(() => import('@/pages/NotFound'))

function PageLoader() {
  return (
    <EmptyState
      title="読み込み中…"
      description=""
    />
  )
}

export function App() {
  return (
    <HashRouter>
      <AppShell>
        <ErrorBoundary>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/"             element={<Home />} />
              <Route path="/practice"     element={<Practice />} />
              <Route path="/exam"         element={<Exam />} />
              <Route path="/exam/result"  element={<ExamResult />} />
              <Route path="/review"       element={<Review />} />
              <Route path="/dashboard"    element={<Dashboard />} />
              <Route path="*"             element={<NotFound />} />
            </Routes>
          </Suspense>
        </ErrorBoundary>
      </AppShell>
    </HashRouter>
  )
}
