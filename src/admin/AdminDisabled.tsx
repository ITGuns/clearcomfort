import { Navigate } from 'react-router-dom'

/**
 * Stand-in for the staff dashboard in production builds.
 *
 * vite.config.ts aliases `./admin/AdminApp` to this module unless
 * VITE_ENABLE_ADMIN=true, so none of the dashboard code — including its
 * client-side password — is emitted into a public deployment at all.
 */
export default function AdminDisabled() {
  return <Navigate to="/" replace />
}
