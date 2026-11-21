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
    <main className="mx-auto w-full max-w-368 flex-1 px-4 pb-10 md:px-10 lg:px-20">
      <section className="grid items-center gap-10 py-10 md:grid-cols-2 md:gap-8 md:py-20 lg:gap-16">
        <div>
          <Typography as="h1" variant="hero-heading" className="max-w-[11ch] text-balance text-5xl leading-[0.98] tracking-tight lg:text-7xl xl:text-8xl">
            {headline}
          </Typography>
          <Typography variant="hero-body" className="mt-5 max-w-[32ch]">{description}</Typography>
          <Link to={paths.auth.register.path} className={buttonVariants({ size: "lg", className: "mt-6" })}>
            Get Started
          </Link>
        </div>

        <div className="mr-1 border-2 border-ink bg-primary pb-1.5 pl-3 pr-1 shadow-[4px_5px_0_var(--ink)] md:-rotate-1">
          <div className="border-x-2 border-b-2 border-ink bg-card px-4 pb-7 pt-5 sm:px-6 lg:p-9">
            <table className="w-full border-collapse text-left text-base lg:text-xl">
              <caption className="border-b-2 border-ink pb-4 text-left">
                <span className="flex items-center justify-between gap-2">
                  <span className="text-3xl font-bold tracking-tight lg:text-4xl">Sample daybook</span>
                  <img src={bkHeroLogo} alt="" className="size-12 lg:size-16" />
                </span>
              </caption>
              <tbody>
                {daybook.entries.map(([label, amount]) => <tr key={label} className="border-b border-ink/25">
                  <th scope="row" className="py-4 pr-2 font-medium">{label}</th>
                  <td className="text-right whitespace-nowrap">
                    <Typography as="span" variant="numeric-md" className="text-sm lg:text-lg">{amount}</Typography>
                  </td>
                </tr>)}
              </tbody>
              <tfoot className="border-t-4 border-double border-ink">
                <tr>
                  <th scope="row" className="pt-5">Balance</th>
                  <td className="pt-5 text-right">
                    <Typography variant="numeric-md" className="bg-accent px-1 text-xl whitespace-nowrap lg:text-3xl">{daybook.balance}</Typography>
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </section>

      <section aria-labelledby="purchase-heading" className="border-y-2 border-ink bg-card">
        <header className="border-b border-ink px-5 py-4 lg:px-7">
          <Typography as="h2" variant="heading-lg" id="purchase-heading">Follow a grocery purchase</Typography>
        </header>
        <ol className="grid divide-y divide-ink/25 lg:grid-cols-3 lg:divide-x lg:divide-y-0">
          <li className="p-5 lg:p-7">
            <img src={transactionIcon} alt="" className="mb-3 size-8" />
            <Typography as="h3" variant="heading-sm">Record an expense</Typography>
            <div className="mt-3 flex flex-wrap items-baseline justify-between gap-x-2 border-y border-ink/25 py-2">
              <span>{groceryPurchase.category}</span>
              <Typography variant="numeric-md" className="text-xl text-destructive">−{formatAmount(groceryPurchase.spent)}</Typography>
            </div>
          </li>
          <li className="p-5 lg:p-7">
            <img src={categoryIcon} alt="" className="mb-3 size-8" />
            <Typography as="h3" variant="heading-sm">Organize the entry</Typography>
            <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 border-y border-ink/25 py-2">
              <dt>Account</dt><dd className="font-bold">{groceryPurchase.account}</dd>
              <dt>Category</dt><dd className="font-bold">{groceryPurchase.category}</dd>
            </dl>
            <p className="mt-2">{groceryPurchase.description}</p>
          </li>
          <li className="p-5 lg:p-7">
            <img src={budgetIcon} alt="" className="mb-3 size-8" />
            <Typography as="h3" variant="heading-sm">Check the budget</Typography>
            <p className="mt-3">{formatAmount(groceryPurchase.spent)} spent of a {formatAmount(groceryPurchase.budget)} grocery budget.</p>
            <progress aria-label="Sample grocery budget used" value={groceryPurchase.spent} max={groceryPurchase.budget}
              className="my-2 block h-3 w-full appearance-none border border-ink bg-background [&::-webkit-progress-bar]:bg-background [&::-webkit-progress-value]:bg-accent [&::-moz-progress-bar]:bg-accent" />
            <p><Typography variant="numeric-md" className="text-xl">{formatAmount(groceryPurchase.budget - groceryPurchase.spent)}</Typography> remaining</p>
          </li>
        </ol>
      </section>
    </main>
    <AppFooter />
  </div>
}
