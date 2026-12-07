import { SidebarInset, SidebarProvider, SidebarTrigger } from "../ui/sidebar";
import { AppSidebar, type SidebarItem } from "../appsidebar";
import { paths } from "@/config/path";
import transactionIcon from "@/assets/transaction.svg";
import accountIcon from "@/assets/account.svg";
import budgetIcon from "@/assets/budget.svg";
import analyticsIcon from "@/assets/analytics.svg";
import categoryIcon from "@/assets/category.svg";
import balanceHistoryIcon from "@/assets/balance-history.svg";

const menus: SidebarItem[] = [
  { title: "Transaction", path: paths.app.root.path, icon: transactionIcon, end: true },
  { title: "Account", path: paths.app.account.path, icon: accountIcon, end: false },
  { title: "Budget", path: paths.app.budget.path, icon: budgetIcon, end: false },
  { title: "Analytics", path: paths.app.analytics.path, icon: analyticsIcon, end: false },
  { title: "Category", path: paths.app.category.path, icon: categoryIcon, end: false },
  { title: "Balance History", path: paths.app.balanceHistory.path, icon: balanceHistoryIcon, end: false },
]

interface DashboardLayoutProps {
  children: React.ReactNode
}
export const DashboardLayout = ({ children }: DashboardLayoutProps) => {
  return <SidebarProvider>
    <AppSidebar sidebarMenu={menus} />

    <SidebarInset className="min-w-0 max-w-full px-4 py-2 md:px-6 lg:px-8">
      <SidebarTrigger variant={"link"} />
      <main>
        {children}
      </main>
    </SidebarInset>
  </SidebarProvider>
}


