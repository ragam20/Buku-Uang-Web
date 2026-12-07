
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
    },
    otp: {
      path: "/auth/otp",
    },
    onboarding: {
      path: "/auth/onboarding",
    }
  },

  app: {
    root: {
      path: "/dashboard",
      getHref: () => paths.app.root.path,
    },
    budget: {
      path: "/dashboard/budget",
      getHref: () => paths.app.budget.path,
    },
    budgetDetail: {
      path: "/dashboard/budget/:budgetId",
      getHref: (budgetId: string) => `/dashboard/budget/${budgetId}`,
    },
    category: {
      path: "/dashboard/category",
      getHref: () => paths.app.category.path,
    },
    balanceHistory: {
      path: "/dashboard/balance-history",
      getHref: () => paths.app.balanceHistory.path,
    },
    analytics: {
      path: "/dashboard/analytics",
      getHref: () => paths.app.analytics.path,
    },
    account: {
      path: "/dashboard/account",
      getHref: () => paths.app.account.path,
    },
    profile: {
      path: "/user/profile",
      getHref: () => paths.app.profile.path,
    },
    setting: {
      path: "/dashboard/setting",
      getHref: () => paths.app.setting.path,
    }
  }
};
