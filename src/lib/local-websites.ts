/** Shared by the Google landing page, its structured data and the portfolio agent. */
export const LOCAL_SITES = {
	businessName: "Spraggins Designs",
	phoneDisplay: "559-818-0467",
	phoneTel: "tel:+15598180467",
	phoneSms: "sms:+15598180467",
	email: "spragginsdesigns@gmail.com",
	city: "Fresno",
	region: "CA",
	serviceAreas: ["Fresno", "Clovis", "Madera", "Sanger"],
	buildPrice: "$299",
	buildPriceValue: "299",
	hostingPrice: "$19 a month",
	hostingPriceValue: "19",
	googleProfileUrl: "https://share.google/4dXY6UKSVBh3YUIvT",
	pageUrl: "https://www.spragginsdesigns.xyz/local-websites",
	logo: "/images/spraggins-designs-relay.png"
} as const;

export const ENGINEERING_SERVICES = [
	{
		title: "Mobile app development",
		description: "I build iPhone and Android apps, connect them to your backend and handle testing, store review and releases."
	},
	{
		title: "Custom web applications",
		description: "I build tools people use to run a business, from class registration and customer accounts to product catalogs your staff can update."
	},
	{
		title: "AI and automation",
		description: "I build search and Q&A tools that cite their sources, and automate repetitive work like assigning tasks and tracking results."
	},
	{
		title: "Backend systems and APIs",
		description: "I design databases and connect services so your website, mobile apps and internal tools can share the same information."
	},
	{
		title: "Website design and development",
		description: "I design and build sites that show your work and make it easy to book a class, ask about a product or get in touch."
	}
] as const;

export const SAMPLE_SITES = [
	{
		name: "Walters & Associates",
		url: "https://fresnosites.com/walters-associates",
		preview: "/images/work/walters-associates-preview.webp",
		note: "A law office where visitors can find help by topic and ask for a call back."
	},
	{
		name: "Woodward Park Optometric Group",
		url: "https://fresnosites.com/woodward-park-optometric-group",
		preview: "/images/work/woodward-optometric-preview.webp",
		note: "An eye care office with insurance information, exam details and directions."
	}
] as const;

export interface OfferItem {
	title: string;
	description: string;
}

export const WHAT_YOU_GET: OfferItem[] = [
	{
		title: "A site built around your work",
		description: "I write the pages using your business listing, photos and the services you offer. You check the details before the site goes live."
	},
	{
		title: "Easy contact on a phone",
		description: "Customers can tap to call or text you. If they use the contact form, their message goes straight to your email."
	},
	{
		title: "Local search setup",
		description: "I label your hours, services and location so search engines can read the same details your customers see."
	},
	{
		title: "Domain and hosting",
		description: "I connect your domain or register one for you. Monthly hosting includes your domain, a secure connection and the contact form."
	}
];

export const HOW_IT_LANDS: OfferItem[] = [
	{
		title: "Send me your business name",
		description: "Text me your name and what you do. If you already have a website or a Google listing, send that along too."
	},
	{
		title: "Review the site on your phone",
		description: "I send you a link. Look through the photos, check the hours and tell me what you want changed."
	},
	{
		title: "Give me the go-ahead",
		description: "Once you approve the site, I publish it on your domain. Most sites can go live within a day."
	}
];

export const FAQ_ITEMS: OfferItem[] = [
	{
		title: "What if I only have an idea for an app?",
		description: "Tell me who would use it and what they need to do. We can work out the smallest useful version and decide whether it makes sense to start on the web, on a phone or both."
	},
	{
		title: "Can you work on software I already have?",
		description: "Yes. Tell me what works today and where people get stuck. That helps me see whether you need a new feature, a fix or a change to how your systems connect."
	},
	{
		title: "How much does a custom project cost?",
		description: "Custom work is quoted separately. The price depends on the features, platforms and integrations you need. The fixed website package only covers a small business site."
	},
	{
		title: "What does the small business website package cost?",
		description: `The one-time build is ${LOCAL_SITES.buildPrice}. After that, ${LOCAL_SITES.hostingPrice} covers your domain, hosting, SSL and contact form. Hosting is month to month with no contract.`
	},
	{
		title: "Can I keep my current domain?",
		description: "Yes. I can connect the new site to the web address your customers already know."
	},
	{
		title: "What if my hours or services change?",
		description: "Text me the new hours or send me a photo to swap in. For bigger changes like adding a page, I'll give you a price before I start."
	},
	{
		title: "What happens if I cancel hosting?",
		description: "You keep your site and domain. I'll send you the files and help point the domain to your new host."
	}
];
