import { createBrowserRouter, Navigate, redirect, RouterProvider } from "react-router"
import { paths } from "../config/path"
import LandingPage from "./pages/landing"
import { GuestLayout } from "../lib/guest-layout"
import { ProtectedLayout } from "../lib/protected-layout"
import { AppRoot } from "./root"
import TransactionPage from "./pages/dashboard/transactions/page"
import BudgetPage from "./pages/dashboard/budget/page"
import BudgetDetailPage from "./pages/dashboard/budget/detail"
import AccountPage from "./pages/dashboard/account/page"
import CategoryPage from "./pages/dashboard/category/page"
import BalanceHistoryPage from "./pages/dashboard/balance-history/page"
import SettingPage from "./pages/dashboard/setting/page"
import ProfilePage from "./pages/dashboard/user/profile"
import LoginPage from "./pages/auth/login"
import RegisterPage from "./pages/auth/register"
import OnboardingPage from "./pages/auth/onboarding"

const createRouter = createBrowserRouter([
  {
    Component: GuestLayout,
    children: [
      { path: paths.landing.path, Component: LandingPage },
      { path: paths.auth.login.path, Component: LoginPage },
      { path: paths.auth.register.path, Component: RegisterPage },
    ],
  },
  {
    path: paths.auth.otp.path,
    element: <Navigate to={paths.auth.login.path} replace />,
  },
  {
    path: paths.auth.onboarding.path,
    Component: OnboardingPage,
  },
  {
    path: paths.app.profile.path,
    element: (
      <ProtectedLayout>
        <AppRoot />
      </ProtectedLayout>
    ),
    children: [{ index: true, Component: ProfilePage }],
  },
  {
    element: (
      <ProtectedLayout>
        <AppRoot />
      </ProtectedLayout>
    ),

    children: [
      {
        path: paths.app.root.path,
        Component: TransactionPage,
      },
      {
        path: paths.app.budget.path,
        Component: BudgetPage,
      },
      {
        path: "/dashboard/budget",
        loader: ({ request }) => redirect(`${paths.app.budget.path}${new URL(request.url).search}`),
      },
      {
        path: paths.app.budgetDetail.path,
        Component: BudgetDetailPage,
      },
      {
        path: "/dashboard/budget/:budgetId",
        loader: ({ params, request }) => redirect(
          `${paths.app.budgetDetail.getHref(params.budgetId!)}${new URL(request.url).search}`
        ),
      },
      {
        path: paths.app.analytics.path,
        lazy: async () => ({ Component: (await import("./pages/dashboard/analytic/page")).default }),
      },
      {
        path: paths.app.account.path,
        Component: AccountPage,
      },
      {
        path: paths.app.category.path,
        Component: CategoryPage,
      },
      {
        path: paths.app.balanceHistory.path,
        Component: BalanceHistoryPage,
      },
      {
        path: paths.app.setting.path,
        Component: SettingPage
      },
    ]
  }
])

export const AppRouter = () => {
  return <>
    <RouterProvider router={createRouter} />
  </>
}
