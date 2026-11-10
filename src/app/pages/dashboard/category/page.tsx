import { Head } from "@/components/seo/head";
import { AddCategory } from "@/features/category/components/add-category";

export default function CategoryPage() {
  return <div>
    <Head title="Category" />
    <main className="mt-2">
      <h1 className="font-bold font-display text-3xl">Category</h1>
      <p>Add your expense or income category</p>
      <div className="my-4" />
      <AddCategory />
    </main>
  </div>
}
