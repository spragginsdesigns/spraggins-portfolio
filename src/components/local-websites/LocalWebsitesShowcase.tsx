import ProjectDeck from "../ProjectDeck";
import Image from "next/image";
import { slugifyHeading } from "@/lib/article-headings";
import { BrandIcon } from "../BrandIcon";
import { ArrowDown, ArrowUpRight, Bot, Eye, Globe, Mail, MapPin, MessageSquare, PanelsTopLeft,
	Phone, Plus, Scale, Server, Smartphone, Store, Wrench, type LucideIcon } from "lucide-react";
import CredibilityStrip from "./CredibilityStrip";
import CallTextButtons from "./CallTextButtons";
import IntakeForm from "./IntakeForm";
import { ENGINEERING_SERVICES, FAQ_ITEMS, HOW_IT_LANDS, LOCAL_SITES, SAMPLE_SITES, WHAT_YOU_GET } from "@/lib/local-websites";

const serviceIcons: Record<string, LucideIcon> = {
	"Mobile app development": Smartphone,
	"Custom web applications": PanelsTopLeft,
	"AI and automation": Bot,
	"Backend systems and APIs": Server,
	"Website design and development": Globe,
	"A site built around your work": Store,
	"Easy contact on a phone": Phone,
	"Local search setup": MapPin,
	"Domain and hosting": Server,
	"Walters & Associates": Scale,
	"Woodward Park Optometric Group": Eye
};

function ServiceIcon({ name }: { name: string }) {
	const Icon = serviceIcons[name] ?? Wrench;
	return <Icon size={19} className="shrink-0 text-primary" aria-hidden="true" />;
}

const heading = "font-heading text-3xl font-bold tracking-tight md:text-4xl";
const eyebrow = "text-xs font-semibold uppercase tracking-[0.16em] text-primary";
const split = "grid gap-8 border-b py-14 md:grid-cols-[2fr_3fr] md:gap-16 md:py-20";

export default function LocalWebsitesShowcase() {
	return (
		<div className="mx-auto max-w-[79.5rem] px-5 pt-16 md:px-7">
			<section className="grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[1.05fr_.95fr] lg:gap-14 lg:py-20">
				<div>
					<p className={eyebrow}>{LOCAL_SITES.businessName} · {LOCAL_SITES.city}, CA</p>
					<h1 className="mt-5 font-heading text-[clamp(2.5rem,5.1vw,4.5rem)] font-bold leading-[1.04] tracking-[-0.05em]">
						Senior Software <span className="text-primary">Engineer</span>
					</h1>
					<p className="mt-6 max-w-xl text-lg leading-relaxed md:text-xl">
						I’m Austin Spraggins. I have more than eight years of experience building software, from local business websites to full-scale web and mobile apps.
					</p>
					<p className="mb-7 mt-4 max-w-xl leading-relaxed text-muted-foreground md:text-lg">
						I’m the co-founder and former CTO of LineCrush. I started the web app, and Jay Raynor and I grew it into a sports research business with paying customers. I started both native apps and led our iPhone and Android releases.
					</p>
					<CallTextButtons />
					<div className="mt-5 flex flex-wrap gap-x-6 gap-y-3 text-sm">
						<a href="#get-started" className="inline-flex items-center gap-2 underline underline-offset-4 hover:text-primary">
							<MessageSquare size={16} aria-hidden />Tell me about your project <ArrowDown size={16} aria-hidden />
						</a>
						<a href="#websites" className="inline-flex items-center gap-2 text-muted-foreground underline underline-offset-4 hover:text-primary">
							<Globe size={16} aria-hidden />Website package
						</a>
					</div>
				</div>
				<ProjectDeck local />
			</section>

			<CredibilityStrip />
			<section id="what-i-build" className={split}>
				<div>
					<h2 className={heading}>What I build</h2>
					<p className="mt-4 leading-relaxed text-muted-foreground">
						You work directly with me, from deciding what to build first to getting it into your customers’ hands.
					</p>
				</div>
				<div className="space-y-6">
					{ENGINEERING_SERVICES.map(item => (
						<div key={item.title}>
							<h3 className="flex items-center gap-2 text-lg font-semibold"><ServiceIcon name={item.title} />{item.title}</h3>
							<p className="mt-1 leading-relaxed text-muted-foreground">{item.description}</p>
						</div>
					))}
				</div>
			</section>

			<section id="software" className="border-b py-14 md:py-20">
				<h2 className={heading}>Software people use</h2>
				<div className="mt-8 grid gap-9 md:grid-cols-2">
					{[
						{ title: "SureWord", href: "https://sureword.app", image: "sureword-social.jpg", alt: "SureWord Bible study app", body: "I built SureWord to help you grow in your daily walk with God. I designed the AI to answer as a saved believer in Jesus Christ. Each day, it draws on your Bible reading, questions and notes to prepare a personal devotional that helps you apply God’s Word to what you’re facing." },
						{ title: "Two Cities Off Road", href: "https://twocitiesoffroad.com/", image: "two-cities-live.webp", alt: "Two Cities Off Road website featuring a custom buggy", body: "I built the parts catalog, fabrication gallery and inquiry form for this Fresno shop. The owner can change products and photos, preview the changes and publish them." }
					].map(project => (
						<a key={project.title} href={project.href} className="group">
							<div className="relative aspect-[1200/630] overflow-hidden rounded-xl border group-hover:border-primary">
								<Image src={`/images/work/${project.image}`} alt={project.alt} fill sizes="(max-width: 767px) 95vw, 590px" className="object-cover" />
							</div>
							<h3 className="mt-4 flex items-center justify-between font-heading text-xl font-bold group-hover:text-primary">
								<span className="flex items-center gap-2.5"><BrandIcon href={project.href} size={28} />{project.title}</span> <ArrowUpRight className="shrink-0" aria-hidden />
							</h3>
							<p className="mt-2 leading-relaxed text-muted-foreground">{project.body}</p>
						</a>
					))}
				</div>
			</section>

			<section id="websites" className={split}>
				<div>
					<p className={eyebrow}>Fixed-price package</p>
					<h2 className={`mt-3 ${heading}`}>Small business websites</h2>
					<p className="mt-5 text-lg">
						<strong>{LOCAL_SITES.buildPrice}</strong> to build, then <strong>{LOCAL_SITES.hostingPrice}</strong> for hosting.
					</p>
					<p className="mt-2 leading-relaxed text-muted-foreground">
						Most sites can go live within a day. No contract. I quote apps and custom software separately.
					</p>
				</div>
				<div className="grid gap-7 sm:grid-cols-2">
					{WHAT_YOU_GET.map(item => (
						<div key={item.title}>
							<h3 className="flex items-center gap-2 font-semibold"><ServiceIcon name={item.title} />{item.title}</h3>
							<p className="mt-2 leading-relaxed text-muted-foreground">{item.description}</p>
						</div>
					))}
				</div>
			</section>

			<section id="demos" className="border-b py-14 md:py-20">
				<h2 className={heading}>Explore two demo sites</h2>
				<p className="mt-3 max-w-2xl text-muted-foreground">Open either example to see how a customer would find a service or get in touch.</p>
				<div className="mt-8 grid gap-9 md:grid-cols-2">
					{SAMPLE_SITES.map(site => (
						<a key={site.url} href={site.url} target="_blank" rel="noopener noreferrer" className="group min-w-0">
							<div className="relative aspect-[16/10] overflow-hidden rounded-xl border transition-colors group-hover:border-primary">
								<Image src={site.preview} alt="" fill sizes="(max-width: 767px) 95vw, 590px" className="object-cover object-top" />
							</div>
							<h3 className="mt-4 flex items-center justify-between gap-2 font-heading text-lg font-bold group-hover:text-primary">
								<span className="flex items-center gap-2.5"><ServiceIcon name={site.name} />{site.name}</span><ArrowUpRight size={20} className="shrink-0" aria-hidden />
							</h3>
							<p className="mt-1 text-sm leading-relaxed text-muted-foreground">{site.note}</p>
						</a>
					))}
				</div>
			</section>

			<section id="process" className={split}>
				<h2 className={heading}>How the website package works</h2>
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

			<section id="faq" className={split}>
				<h2 className={heading}>Common questions</h2>
				<div className="-my-5 divide-y">
					{FAQ_ITEMS.map(item => (
						<details key={item.title} id={slugifyHeading(item.title)} className="group">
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
					<h2 className={heading}>Tell me about your project</h2>
					<p className="mb-6 mt-4 leading-relaxed text-muted-foreground">Call or text me directly, or send the form and I’ll text you back within one business day.</p>
					<CallTextButtons />
					<a href={`mailto:${LOCAL_SITES.email}`} className="mt-5 inline-flex items-center gap-2 break-all text-primary hover:underline"><Mail size={17} aria-hidden />{LOCAL_SITES.email}</a>
				</div>
				<IntakeForm idPrefix="page-intake" />
			</section>
		</div>
	);
}
