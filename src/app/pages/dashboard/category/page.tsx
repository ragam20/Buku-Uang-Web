import { Head } from "@/components/seo/head";
import { ListCategory } from "@/features/category/components/list-category";
import { useAuthStore } from "@/lib/stores/auth.store";

export default function CategoryPage() {
  const sessionVersion = useAuthStore((state) => state.sessionVersion);
  return <div className="flex min-w-0 flex-col gap-6 @4xl:gap-8">
    <Head title="Category" />
    <ListCategory key={sessionVersion} sessionVersion={sessionVersion} />
  </div>
}
