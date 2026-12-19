import { SidebarInset, SidebarProvider, SidebarTrigger } from "../ui/sidebar";
import { AppTitle } from "../apptitle";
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

    <SidebarInset className="@container min-w-0 max-w-full gap-4 px-4 pt-4 pb-8 md:px-6 lg:px-8">
      <div className="flex items-center gap-3 border-b border-ink/20 pb-3 md:border-0 md:pb-0">
        <SidebarTrigger className="-ml-2 [&_svg]:size-6" />
        <div className="md:hidden"><AppTitle /></div>
      </div>
      {children}
    </SidebarInset>
  </SidebarProvider>
}


