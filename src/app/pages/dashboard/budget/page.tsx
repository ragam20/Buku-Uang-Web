import { Typography } from "@/components/ui/typography";
import { Head } from "@/components/seo/head";
import { SpacerY } from "@/components/space";
import { AddBudget } from "@/features/budget/components/add-budget";
import { ListBudget } from "@/features/budget/components/list-budget";

export default function BudgetPage() {
  return <div>
    <Head title="Budget" />
    <main className="mt-2">
      <Typography as="h1" variant="heading-lg">Budget</Typography>
      <Typography as="p" variant="body-md">Plan your spending and stay within your limit</Typography>

      <SpacerY space={4} />

      <AddBudget />

      <SpacerY space={4} />

      <ListBudget />
    </main>

  </div>
}
