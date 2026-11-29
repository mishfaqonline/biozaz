import { notFound } from "next/navigation";
import SolutionPage from "../../../components/SolutionPage";
import { solutionList, getSolution } from "../../../content/solutions";
import { buildMetadata } from "../../../lib/site";

export function generateStaticParams() {
  return solutionList.map((solution) => ({ slug: solution.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const solution = getSolution(slug);
  if (!solution) return {};
  return buildMetadata({
    title: solution.title,
    description: solution.description,
    path: solution.path
  });
}

export default async function Page({ params }) {
  const { slug } = await params;
  const solution = getSolution(slug);
  if (!solution) notFound();
  return <SolutionPage solution={solution} />;
}
