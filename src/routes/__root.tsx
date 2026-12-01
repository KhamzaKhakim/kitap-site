import { Link, Outlet, createRootRoute, useRouterState } from '@tanstack/react-router'
import { BottomNav, SiteHeader } from '#/components/layout'

import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools'
import { TanStackDevtools } from '@tanstack/react-devtools'

import '../styles.css'

export const Route = createRootRoute({
  component: RootComponent,
  notFoundComponent: NotFound,
})

function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4 p-6 text-center">
      <p className="text-foil font-serif text-4xl font-bold">Бет табылмады</p>
      <Link to="/" className="btn-gold px-6 py-2.5">
        Басты бетке
      </Link>
    </div>
  )
}

function RootComponent() {
  const pathname = useRouterState({ select: (s) => s.location.pathname })
  const isLanding = pathname === '/'
  // Games are full-screen on phones: no tab bar to tap by accident.
  const showTabs = !isLanding && !/^\/tapsyrmalar\/.+/.test(pathname)
  return (
    <>
      {!isLanding && <SiteHeader />}
      {/* leave room for the phone tab bar */}
      <div className={showTabs ? 'pb-[calc(4.25rem+env(safe-area-inset-bottom))] md:pb-0' : ''}>
        <Outlet />
      </div>
      {showTabs && <BottomNav />}
      <TanStackDevtools
        config={{
          position: 'middle-right',
        }}
        plugins={[
          {
            name: 'TanStack Router',
            render: <TanStackRouterDevtoolsPanel />,
          },
        ]}
      />
    </>
  )
}
