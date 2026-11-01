
export const paths = {
  landing: {
    path: "/",
    getHref: () => "/",
  },

  auth: {
    login: {
      path: "/auth/login",
      getHref: (redirectTo?: string | null) => `${redirectTo ? `?redirectTo=${encodeURIComponent(redirectTo)}` : ""}`
    },
    register: {
      path: "/auth/register",
      getHref: () => paths.auth.register.path,
    }
  },

  app: {
    dashboard: {
      path: "/dashboard",
      getHref: () => paths.app.dashboard.path,
    },
    budget: {
      path: "/dashboard/budget",
      getHref: () => paths.app.budget.path,
    },
    category: {
      path: "/dashboard/category",
      getHref: () => paths.app.category.path,
    },
    analytics: {
      path: "/dashboard/analytics",
      getHref: () => paths.app.analytics.path,
    },
    account: {
      path: "/dashboard/account",
      getHref: () => paths.app.account.path,
    },
  }
};
