import { AppRouter } from "./router"

/* Temporary icon preview, kept here for easy re-enabling.
import accountIcon from "@/assets/account.svg"
import analyticsIcon from "@/assets/analytics.svg"
import budgetIcon from "@/assets/budget.svg"
import categoryIcon from "@/assets/category.svg"
import settingsIcon from "@/assets/settings.svg"
import transactionIcon from "@/assets/transaction.svg"

const icons = [
  { label: "Transaction", src: transactionIcon },
  { label: "Account", src: accountIcon },
  { label: "Budget", src: budgetIcon },
  { label: "Analytics", src: analyticsIcon },
  { label: "Category", src: categoryIcon },
  { label: "Settings", src: settingsIcon },
]

function IconPreview() {
  return (
    <main className="grid min-h-screen grid-cols-2 content-start gap-6 p-8 sm:grid-cols-3">
      {icons.map((icon) => (
        <div key={icon.label} className="flex flex-col items-center gap-2">
          <img src={icon.src} alt="" className="size-10 object-contain" />
          <span>{icon.label}</span>
        </div>
      ))}
    </main>
  )
}
*/

function App() {
  return <AppRouter />
}

export default App
