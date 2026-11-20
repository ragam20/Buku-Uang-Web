import { useState } from "react"
import { LoadingScreen } from "@/components/loading-screen"
import { AppRouter } from "./router"

function App() {
  const [refreshing, setRefreshing] = useState(() => {
    const [navigation] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[]
    return navigation?.type === "reload"
  })

  if (refreshing) return <LoadingScreen message="Loading Buku Uang…" onComplete={() => setRefreshing(false)} />

  return <AppRouter />
}

export default App
