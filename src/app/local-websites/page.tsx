import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import LocalWebsitesShowcase from "@/components/local-websites/LocalWebsitesShowcase";
import { ENGINEERING_SERVICES, FAQ_ITEMS, LOCAL_SITES } from "@/lib/local-websites";

const BASE_URL = "https://www.spragginsdesigns.xyz";

const title = `Custom Software & Mobile App Development in ${LOCAL_SITES.city} | ${LOCAL_SITES.businessName}`;
const description = `Austin Spraggins is a senior software engineer in ${LOCAL_SITES.city} with 8+ years of experience. The LineCrush co-founder builds mobile apps, websites and custom software.`;

export const metadata: Metadata = {
	title,
	description,
	keywords:
		"Fresno software engineer, iOS and Android app development, custom software, website design, API integration, Spraggins Designs, Austin Spraggins",
	alternates: {
		canonical: LOCAL_SITES.pageUrl
	},
	openGraph: {
		title,
		description,
		url: LOCAL_SITES.pageUrl,
		siteName: "Austin Spraggins - Spraggins Designs",
		images: [
			{
				url: LOCAL_SITES.logo,
				width: 1024,
				height: 1024,
				alt: `${LOCAL_SITES.businessName} logo`
			}
		],
		locale: "en_US",
		type: "website"
	},
	twitter: {
		card: "summary",
		title,
		description,
		images: [
			{
				url: LOCAL_SITES.logo,
				alt: `${LOCAL_SITES.businessName} logo`
			}
		]
	}
};

const serviceJsonLd = {
	"@context": "https://schema.org",
	"@type": "ProfessionalService",
	name: LOCAL_SITES.businessName,
	description,
	url: LOCAL_SITES.pageUrl,
	telephone: LOCAL_SITES.phoneTel.slice(4),
	logo: BASE_URL + LOCAL_SITES.logo,
	image: BASE_URL + "/images/profile_pic_main2_lessthan1MB.png",
	openingHoursSpecification: {
		"@type": "OpeningHoursSpecification",
		dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
		opens: "09:00",
		closes: "17:00"
	},
	email: LOCAL_SITES.email,
	sameAs: [LOCAL_SITES.googleProfileUrl],
	areaServed: LOCAL_SITES.serviceAreas.map(city => ({
		"@type": "City",
		name: `${city}, ${LOCAL_SITES.region}`
	})),
	address: {
		"@type": "PostalAddress",
		addressLocality: LOCAL_SITES.city,
		addressRegion: LOCAL_SITES.region,
		addressCountry: "US"
	},
	founder: {
		"@type": "Person",
		name: "Austin Spraggins",
		jobTitle: "Senior Software Engineer",
		url: BASE_URL
	},
	makesOffer: [
		...ENGINEERING_SERVICES.map(({ title, description }) => ({
			"@type": "Offer",
			itemOffered: { "@type": "Service", name: title, description },
			url: LOCAL_SITES.pageUrl
		})),
		{
			"@type": "Offer",
			name: "Local business website build",
			price: LOCAL_SITES.buildPriceValue,
			priceCurrency: "USD",
			url: LOCAL_SITES.pageUrl
		},
		{
			"@type": "Offer",
			name: "Hosting, domain, SSL, and contact form",
			price: LOCAL_SITES.hostingPriceValue,
			priceCurrency: "USD",
			priceSpecification: {
				"@type": "UnitPriceSpecification",
				price: LOCAL_SITES.hostingPriceValue,
				priceCurrency: "USD",
				billingIncrement: 1,
				unitCode: "MON"
			},
			url: LOCAL_SITES.pageUrl
		}
	]
};

const faqJsonLd = {
	"@context": "https://schema.org",
	"@type": "FAQPage",
	mainEntity: FAQ_ITEMS.map((item) => ({
		"@type": "Question",
		name: item.title,
		acceptedAnswer: {
			"@type": "Answer",
			text: item.description
		}
	}))
};

export default function LocalWebsitesPage() {
	return (
		<main className="bg-background min-h-screen relative">
			<script
				type="application/ld+json"
				dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }}
			/>
			<script
				type="application/ld+json"
				dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
			/>
			<div className="relative z-10">
				<Header />
				<LocalWebsitesShowcase />
				<Footer />
			</div>
		</main>
	);
}
