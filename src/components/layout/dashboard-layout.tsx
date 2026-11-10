import { SidebarInset, SidebarProvider, SidebarTrigger } from "../ui/sidebar";
import { AppSidebar, type SidebarItem } from "../appsidebar";
import { paths } from "@/config/path";

const menus: SidebarItem[] = [
  { title: "Transaction", path: paths.app.root.path, end: true },
  { title: "Account", path: paths.app.account.path, end: false },
  { title: "Budget", path: paths.app.budget.path, end: false },
  { title: "Analitycs", path: paths.app.analytics.path, end: false },
  { title: "Category", path: paths.app.category.path, end: false },
]

interface DashboardLayoutProps {
  children: React.ReactNode
}
export const DashboardLayout = ({ children }: DashboardLayoutProps) => {
  return <SidebarProvider>
    <AppSidebar sidebarMenu={menus} />

    <SidebarInset className="max-w-full px-4 py-2">
      <SidebarTrigger variant={"link"} />
      <main>
        {children}
      </main>
    </SidebarInset>
  </SidebarProvider>
}


