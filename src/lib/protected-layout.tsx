import type { ReactNode } from "react"

interface ProtectedLayoutProps {
  children: ReactNode
}
export const ProtectedLayout = ({ children }: ProtectedLayoutProps) => {
  return <> {children} </>
}
