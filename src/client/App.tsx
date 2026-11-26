import { Outlet, RouterProvider, createBrowserRouter, useNavigate } from 'react-router'
import { ClerkProvider } from '@clerk/clerk-react'
import { env } from '@/client/env'
import { SiteLayout } from '@/client/components/site/layout'
import ErrorPage from '@/client/pages/ErrorPage'
import NotFound from '@/client/pages/NotFound'
import Dashboard from '@/client/pages/Dashboard'
import HomePage from '@/client/pages/HomePage'
import PostPage from '@/client/pages/PostPage'
import { SignInPage, SignUpPage } from '@/client/pages/auth'
import {
  ArchivePage,
  BittersweetPage,
  BrutalTendernessPage,
  CinematicFeelsPage,
  SweetDispositionPage,
} from '@/client/pages/sections'

const PUBLISHABLE_KEY = env.CLERK_PUBLISHABLE_KEY
if (!PUBLISHABLE_KEY) {
  throw new Error('BUN_PUBLIC_CLERK_PUBLISHABLE_KEY is not set')
}

function RootLayout() {
  const navigate = useNavigate()
  return (
    <ClerkProvider
      publishableKey={PUBLISHABLE_KEY!}
      routerPush={(to) => navigate(to)}
      routerReplace={(to) => navigate(to, { replace: true })}
      signInUrl="/signin"
      signUpUrl="/signup"
      afterSignOutUrl="/"
    >
      <Outlet />
    </ClerkProvider>
  )
}

const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      {
        element: <SiteLayout />,
        errorElement: <ErrorPage />,
        children: [
          { index: true, element: <HomePage /> },
          { path: 'post/:id', element: <PostPage /> },
          { path: 'archive', element: <ArchivePage /> },
          { path: 'bittersweet', element: <BittersweetPage /> },
          { path: 'brutal-tenderness', element: <BrutalTendernessPage /> },
          { path: 'cinematic-feels', element: <CinematicFeelsPage /> },
          { path: 'sweet-disposition', element: <SweetDispositionPage /> },
          { path: '*', element: <NotFound /> },
        ],
      },
      // Admin and auth pages have their own layouts (no masthead/footer)
      {
        errorElement: <ErrorPage />,
        children: [
          { path: 'dashboard', element: <Dashboard /> },
          { path: 'signin', element: <SignInPage /> },
          { path: 'signup/*', element: <SignUpPage /> },
        ],
      },
    ],
  },
])

export default function App() {
  return <RouterProvider router={router} />
}
