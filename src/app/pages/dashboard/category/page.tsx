import { Head } from "@/components/seo/head";
import { SpacerY } from "@/components/space";
import { AddCategory } from "@/features/category/components/add-category";
import { ListCategory } from "@/features/category/components/list-category";

export default function CategoryPage() {
  return <div>
    <Head title="Category" />
    <main className="mt-2">
      <h1 className="font-bold font-display text-3xl">Category</h1>
      <p>Add your expense or income category</p>

      <SpacerY space={4} />

      <AddCategory />

      <SpacerY space={4} />

      <ListCategory />

    </main>
  </div>
}
