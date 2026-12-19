import { ArrowRight } from "lucide-react"
import { Link } from "react-router"
import bkHeroLogo from "../../assets/book-hero.svg"
import transactionIcon from "../../assets/transaction.svg"
import categoryIcon from "../../assets/category.svg"
import budgetIcon from "../../assets/budget.svg"
import { AppFooter } from "../../components/appfooter"
import { AppHeader } from "../../components/appheader"
import { Head } from "../../components/seo/head"
import { buttonVariants } from "../../components/ui/button"
import { Typography } from "../../components/ui/typography"
import { paths } from "../../config/path"
import { landingContent } from "@/lib/data"

const { headline, description, daybook, groceryPurchase } = landingContent
const formatAmount = (amount: number) => `Rp${amount.toLocaleString("en-US")}`

export default function LandingPage() {
  return <div className="flex min-h-dvh flex-col">
    <Head title={headline} description={description} />
    <AppHeader />
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-12 md:px-6 lg:px-8">
      <section className="grid items-center gap-10 pt-6 pb-12 md:grid-cols-2 md:py-16 lg:gap-16 lg:py-20">
        <div>
          <Typography as="h1" variant="hero-heading" className="max-w-[13ch] text-balance">
            {headline}
          </Typography>
          <Typography variant="hero-body" className="mt-4 max-w-[36ch] font-medium text-ink/80">{description}</Typography>
          <Link to={paths.auth.register.path} className={buttonVariants({ size: "lg", className: "mt-6 gap-4" })}>
            Get Started <ArrowRight aria-hidden="true" className="size-5" />
          </Link>
        </div>

        <div className="relative mx-2 border-2 border-ink bg-primary p-2 pl-4 shadow-card md:-rotate-2 lg:pl-6">
          <div aria-hidden="true" className="absolute inset-y-8 -left-3 flex flex-col justify-between">
            {[1, 2, 3, 4, 5].map(ring => (
              <span key={ring} className="h-2 w-9 border-2 border-ink bg-background shadow-pressed lg:w-12" />
            ))}
          </div>
          <div className="border-2 border-ink bg-card p-4 pl-5 lg:p-8">
            <table className="w-full border-collapse text-left text-base lg:text-xl">
              <caption className="border-b-2 border-ink pb-4 text-left">
                <span className="flex items-center justify-between gap-2">
                  <span className="text-2xl/8 font-bold">Sample daybook</span>
                  <img src={bkHeroLogo} alt="" className="size-12 lg:size-16" />
                </span>
              </caption>
              <tbody>
                {daybook.entries.map(([label, amount]) => <tr key={label} className="border-b border-ink/25">
                  <th scope="row" className="py-4 pr-2 font-semibold">{label}</th>
                  <td className="text-right whitespace-nowrap">
                    <Typography as="span" variant="numeric-sm" className={amount.startsWith("+") ? "text-success" : "text-destructive"}>{amount}</Typography>
                  </td>
                </tr>)}
              </tbody>
              <tfoot className="border-t-4 border-double border-ink">
                <tr>
                  <th scope="row" className="pt-4">Balance</th>
                  <td className="pt-4 text-right">
                    <Typography variant="numeric-lg" className="bg-accent px-1 whitespace-nowrap md:max-lg:text-[1.75rem]/9">{daybook.balance}</Typography>
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </section>

      <section aria-labelledby="purchase-heading" className="data-panel">
        <header className="border-b-2 border-ink bg-secondary/20 px-4 py-4 lg:px-6">
          <Typography as="h2" variant="heading-sm" id="purchase-heading">Follow a grocery purchase</Typography>
        </header>
        <ol className="grid divide-y divide-ink/25 lg:grid-cols-3 lg:divide-x lg:divide-y-0">
          <li className="p-4 lg:p-6">
            <img src={transactionIcon} alt="" className="mb-3 size-8" />
            <Typography as="h3" variant="title-md">Record an expense</Typography>
            <div className="mt-3 flex flex-wrap items-baseline justify-between gap-x-2 border-y border-ink/25 py-2">
              <span>{groceryPurchase.category}</span>
              <Typography variant="numeric-sm" className="text-destructive">−{formatAmount(groceryPurchase.spent)}</Typography>
            </div>
          </li>
          <li className="p-4 lg:p-6">
            <img src={categoryIcon} alt="" className="mb-3 size-8" />
            <Typography as="h3" variant="title-md">Organize the entry</Typography>
            <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 border-y border-ink/25 py-2">
              <dt>Account</dt><dd className="font-bold">{groceryPurchase.account}</dd>
              <dt>Category</dt><dd className="font-bold">{groceryPurchase.category}</dd>
            </dl>
            <p className="mt-2">{groceryPurchase.description}</p>
          </li>
          <li className="p-4 lg:p-6">
            <img src={budgetIcon} alt="" className="mb-3 size-8" />
            <Typography as="h3" variant="title-md">Check the budget</Typography>
            <p className="mt-3"><Typography variant="numeric-sm">{formatAmount(groceryPurchase.spent)}</Typography> spent of a <Typography variant="numeric-sm">{formatAmount(groceryPurchase.budget)}</Typography> grocery budget.</p>
            <progress aria-label="Sample grocery budget used" value={groceryPurchase.spent} max={groceryPurchase.budget}
              className="my-2 block h-3 w-full appearance-none border border-ink bg-background [&::-webkit-progress-bar]:bg-background [&::-webkit-progress-value]:bg-accent [&::-moz-progress-bar]:bg-accent" />
            <p><Typography variant="numeric-sm">{formatAmount(groceryPurchase.budget - groceryPurchase.spent)}</Typography> remaining</p>
          </li>
        </ol>
      </section>
    </main>
    <AppFooter />
  </div>
}
