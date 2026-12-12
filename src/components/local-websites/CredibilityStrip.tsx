import { ArrowUpRight } from "lucide-react";
import { BrandIcon } from "@/components/BrandIcon";
import { LOCAL_SITES } from "@/lib/local-websites";

export default function CredibilityStrip() {
	return (
		<div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-y py-5 text-sm text-muted-foreground">
			<p>Serving {new Intl.ListFormat("en-US").format(LOCAL_SITES.serviceAreas)}, CA</p>
			<a href={LOCAL_SITES.googleProfileUrl} className="inline-flex items-center gap-2 text-foreground hover:text-primary">
				<BrandIcon href={LOCAL_SITES.googleProfileUrl} size={16} />
				Spraggins Designs on Google <ArrowUpRight size={16} aria-hidden />
			</a>
		</div>
	);
}
