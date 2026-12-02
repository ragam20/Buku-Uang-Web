import { Typography } from "@/components/ui/typography";
import { Head } from "@/components/seo/head";
import { SpacerY } from "@/components/space";
import { ListCategory } from "@/features/category/components/list-category";
import { useAuthStore } from "@/lib/stores/auth.store";

export default function CategoryPage() {
  const sessionVersion = useAuthStore((state) => state.sessionVersion);
  return <div>
    <Head title="Category" />
    <main className="mt-2">
      <Typography as="h1" variant="heading-lg">Category</Typography>
      <Typography as="p" variant="body-md">Add your expense or income category</Typography>

      <SpacerY space={4} />

      <ListCategory key={sessionVersion} sessionVersion={sessionVersion} />

    </main>
  </div>
}
