import InitialProfilePage from "@/app/pages/dashboard/user/initial-profile";
import { useSyncExternalStore, type ReactNode } from "react"
import { loadDummyProfile, subscribeToDummyProfile } from "@/types/dummy"

interface ProtectedLayoutProps {
  children: ReactNode
}
export const ProtectedLayout = ({ children }: ProtectedLayoutProps) => {
  const profile = useSyncExternalStore(subscribeToDummyProfile, loadDummyProfile, () => null);
  if (!profile) {
    return <InitialProfilePage />
  }

  return <>
    {children}
  </>
}
