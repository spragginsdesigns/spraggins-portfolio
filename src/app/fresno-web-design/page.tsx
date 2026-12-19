import EngineeringPage, { engineeringMetadata } from "@/components/EngineeringPage";
import { getEngineeringPage } from "@/lib/engineering-pages";

const page = getEngineeringPage("/fresno-web-design")!;
export const metadata = engineeringMetadata(page);
export default function FresnoWebDesignPage() {
	return <EngineeringPage page={page} />;
}
