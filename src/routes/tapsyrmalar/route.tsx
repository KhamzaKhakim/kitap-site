import { createFileRoute, Outlet } from '@tanstack/react-router'

/** Layout for /tapsyrmalar and its games. */
export const Route = createFileRoute('/tapsyrmalar')({ component: Outlet })
