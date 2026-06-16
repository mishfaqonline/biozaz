import CategoryPage from "../../components/CategoryPage";
import { categories } from "../../content/categories";
import { buildMetadata } from "../../lib/site";

const category = categories["diagnostic-equipment"];

export const metadata = buildMetadata({
  title: category.title,
  description: category.description,
  path: category.path
});

export default function Page() {
  return <CategoryPage category={category} />;
}
