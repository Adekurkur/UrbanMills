import Link from "next/link";
import { notFound } from "next/navigation";
import { navigation } from "@/lib/navigation";
import { Card } from "@/components/ui/primitives";

const modules = navigation.slice(1);
type Props = { params: Promise<{ module: string }> };

export function generateStaticParams() {
  return modules.map(({ path }) => ({ module: path.slice(1) }));
}

export async function generateMetadata({ params }: Props) {
  const { module } = await params;
  return { title: modules.find(({ path }) => path === `/${module}`)?.name };
}

export default async function ModulePage({ params }: Props) {
  const { module } = await params;
  const entry = modules.find(({ path }) => path === `/${module}`);
  if (!entry) notFound();
  const Icon = entry.icon;
  return <div className="page-content"><Card className="placeholder">
    <span className="kpi-icon"><Icon size={24} /></span>
    <h1>{entry.name}</h1>
    <p>Coming soon in a future phase of Marketing Hub.</p>
    <Link className="button button-primary" href="/">Back to dashboard</Link>
  </Card></div>;
}
