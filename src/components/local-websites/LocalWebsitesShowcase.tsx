import Image from "next/image";
import { ArrowDown, ArrowUpRight, Plus } from "lucide-react";
import CredibilityStrip from "./CredibilityStrip";
import CallTextButtons from "./CallTextButtons";
import IntakeForm from "./IntakeForm";
import { FAQ_ITEMS, HOW_IT_LANDS, LOCAL_SITES, SAMPLE_SITES, WHAT_YOU_GET } from "@/lib/local-websites";

const heading = "font-heading text-3xl font-bold tracking-tight md:text-4xl";
const eyebrow = "text-xs font-semibold uppercase tracking-[0.16em] text-primary";
const split = "grid gap-8 border-b py-14 md:grid-cols-[2fr_3fr] md:gap-16 md:py-20";

export default function LocalWebsitesShowcase() {
	return (
		<div className="mx-auto max-w-[79.5rem] px-5 pt-16 md:px-7">
			<section className="grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[.95fr_1.05fr] lg:gap-14 lg:py-24">
				<div>
					<p className={eyebrow}>{LOCAL_SITES.businessName}</p>
					<h1 className="mt-5 font-heading text-[clamp(2.5rem,5.1vw,4.5rem)] font-bold leading-[1.04] tracking-[-0.05em]">
						Websites for <span className="text-primary">{LOCAL_SITES.city} small businesses</span>
					</h1>
					<p className="mt-6 max-w-xl leading-relaxed text-muted-foreground md:text-lg">
						I’m Austin Spraggins. I turn your Google listing and photos into a website where customers can see your work, check your hours and reach you from their phone.
					</p>
					<p className="mb-6 mt-5 leading-7">
						<strong>{LOCAL_SITES.buildPrice}</strong> to build, then <strong>{LOCAL_SITES.hostingPrice}</strong> for hosting.
						<span className="block text-muted-foreground">Most sites can go live within a day. No contract.</span>
					</p>
					<CallTextButtons />
					<a href="#get-started" className="mt-5 inline-flex items-center gap-2 text-sm underline underline-offset-4 hover:text-primary">
						Send your business details <ArrowDown size={16} aria-hidden />
					</a>
				</div>
				<figure className="min-w-0">
					<a className="group block" href="https://twocitiesoffroad.com/" target="_blank" rel="noopener noreferrer">
						<Image src="/images/work/two-cities-live.webp" alt="Two Cities Off Road website with a custom buggy crossing the desert" width={1080} height={650} priority sizes="(min-width: 1024px) 600px, 95vw" className="w-full rounded-xl border transition-colors group-hover:border-primary" />
						<span className="mt-4 flex items-center justify-between gap-3 font-heading text-xl font-bold group-hover:text-primary">
							Two Cities Off Road <ArrowUpRight aria-hidden />
						</span>
					</a>
					<figcaption className="mt-1 text-sm leading-relaxed text-muted-foreground">
						Custom client project in Fresno. I built the parts catalog, fabrication gallery and inquiry form, plus an editor for the owner.
					</figcaption>
				</figure>
			</section>

			<CredibilityStrip />
			<section className={split}>
				<h2 className={heading}>What’s included</h2>
				<div className="grid gap-7 sm:grid-cols-2">
					{WHAT_YOU_GET.map(item => (
						<div key={item.title}>
							<h3 className="font-semibold">{item.title}</h3>
							<p className="mt-2 leading-relaxed text-muted-foreground">{item.description}</p>
						</div>
					))}
				</div>
			</section>

			<section className="border-b py-14 md:py-20">
				<h2 className={heading}>Explore two demo sites</h2>
				<p className="mt-3 max-w-2xl text-muted-foreground">Open either example to see how a customer would find a service or get in touch.</p>
				<div className="mt-8 grid gap-9 md:grid-cols-2">
					{SAMPLE_SITES.map(site => (
						<a key={site.url} href={site.url} target="_blank" rel="noopener noreferrer" className="group min-w-0">
							<div className="relative aspect-[16/10] overflow-hidden rounded-xl border transition-colors group-hover:border-primary">
								<Image src={site.preview} alt="" fill sizes="(max-width: 767px) 95vw, 590px" className="object-cover object-top" />
							</div>
							<h3 className="mt-4 flex items-center justify-between gap-2 font-heading text-lg font-bold group-hover:text-primary">
								{site.name}<ArrowUpRight size={20} className="shrink-0" aria-hidden />
							</h3>
							<p className="mt-1 text-sm leading-relaxed text-muted-foreground">{site.note}</p>
						</a>
					))}
				</div>
			</section>

			<section className={split}>
				<h2 className={heading}>From first text to launch</h2>
				<ol className="space-y-7">
					{HOW_IT_LANDS.map((item, i) => (
						<li key={item.title} className="flex gap-5">
							<span aria-hidden className="font-heading text-xl font-bold text-primary">0{i + 1}</span>
							<div>
								<h3 className="text-lg font-semibold">{item.title}</h3>
								<p className="mt-1 leading-relaxed text-muted-foreground">{item.description}</p>
							</div>
						</li>
					))}
				</ol>
			</section>

			<section className={split}>
				<h2 className={heading}>Common questions</h2>
				<div className="-my-5 divide-y">
					{FAQ_ITEMS.map(item => (
						<details key={item.title} className="group">
							<summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 font-semibold hover:text-primary [&::-webkit-details-marker]:hidden">
								{item.title}<Plus size={20} aria-hidden className="shrink-0 text-primary group-open:rotate-45" />
							</summary>
							<p className="pb-5 leading-relaxed text-muted-foreground">{item.description}</p>
						</details>
					))}
				</div>
			</section>

			<section id="get-started" className="grid items-start gap-10 py-14 md:grid-cols-2 md:gap-16 md:py-20">
				<div>
					<div className="mb-6 flex items-center gap-4">
						<Image src="/images/profile_pic_main2_lessthan1MB.png" width={72} height={72} alt="" className="h-[72px] rounded-full object-cover object-[50%_25%]" />
						<div><p className="font-semibold">Austin Spraggins</p><p className="text-sm text-muted-foreground">{LOCAL_SITES.businessName}</p></div>
					</div>
					<h2 className={heading}>Tell me about your business</h2>
					<p className="mb-6 mt-4 leading-relaxed text-muted-foreground">Call or text me directly, or send the form and I’ll text you back within one business day.</p>
					<CallTextButtons />
					<a href={`mailto:${LOCAL_SITES.email}`} className="mt-5 inline-block break-all text-primary hover:underline">{LOCAL_SITES.email}</a>
				</div>
				<IntakeForm idPrefix="page-intake" />
			</section>
		</div>
	);
}
