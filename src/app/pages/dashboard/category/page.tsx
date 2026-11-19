import { Typography } from "@/components/ui/typography";
import { Head } from "@/components/seo/head";
import { SpacerY } from "@/components/space";
import { ListCategory } from "@/features/category/components/list-category";

export default function CategoryPage() {
  return <div>
    <Head title="Category" />
    <main className="mt-2">
      <Typography as="h1" variant="heading-lg">Category</Typography>
      <Typography as="p" variant="body-md">Add your expense or income category</Typography>

      <SpacerY space={4} />

      <ListCategory />

    </main>
  </div>
}
