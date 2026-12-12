import { notFound } from "next/navigation";
import EngineeringPage, { engineeringMetadata } from "@/components/EngineeringPage";
import { engineeringPages, getEngineeringPage } from "@/lib/engineering-pages";

export const dynamicParams = false;
export function generateStaticParams() {
	return engineeringPages.filter(page => page.path.startsWith("/engineering/")).map(page => ({ slug: page.path.split("/").pop()! }));
}
type Props = { params: { slug: string } };
export function generateMetadata({ params }: Props) {
	const page = getEngineeringPage(`/engineering/${params.slug}`);
	return page ? engineeringMetadata(page) : {};
}
export default function EngineeringTopicPage({ params }: Props) {
	const page = getEngineeringPage(`/engineering/${params.slug}`);
	if (!page) notFound();
	return <EngineeringPage page={page} />;
}
