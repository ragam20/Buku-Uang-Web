import { Outlet } from "react-router"
import { DashboardLayout } from "../components/layout/dashboard-layout"

export const AppRoot = () => {
  return <DashboardLayout>
    <Outlet />
  </DashboardLayout>
}
