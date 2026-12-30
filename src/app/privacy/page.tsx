import type { Metadata } from "next";
import LegalPage from "@/components/legal/LegalPage";

const pageUrl = "https://www.spragginsdesigns.xyz/privacy";
const title = "Privacy Policy | SpragginsDesigns";
const description =
	"How SpragginsDesigns (Austin Spraggins) handles information, including text messages sent by the Echo personal assistant.";

export const metadata: Metadata = {
	title,
	description,
	alternates: { canonical: pageUrl }
};

export default function PrivacyPage() {
	return (
		<LegalPage
			eyebrow="Legal"
			title="Privacy Policy"
			updated="December 13, 2026"
			intro={
				<p>
					SpragginsDesigns is a sole proprietorship operated by Austin Spraggins. This policy covers this website and
					Echo, a private AI assistant that sends text messages from the toll-free number (833) 719-7311.
				</p>
			}
			sections={[
				{
					heading: "Information we collect",
					body: (
						<p>
							This website does not require an account and does not sell or rent personal information. Echo only
							processes the phone number and message content of its owner, who opted in by texting the assistant.
						</p>
					)
				},
				{
					heading: "Portfolio analytics",
					body: (
						<p>We use Vercel Analytics and measure visits, résumé views and download clicks, case studies, social links, guide use and successful contact submissions. Some links have a code that lets Austin associate activity with an application he sent. Anyone with that link can use it. We use a random browser ID for up to 90 days and tab storage for a session that expires after 30 minutes of inactivity. Our private engagement report keeps events for up to 90 days and excludes messages and contact details. A daily network address hash limits abuse. Do Not Track and Global Privacy Control disable this engagement tracking.</p>
					)
				},
				{
					heading: "Portfolio guide",
					body: <>
						<p>The guide keeps your chat in memory in this tab. New chat clears it. Reloading the page also clears it. The optional terminal stores recent commands in this tab’s session storage.</p>
						<p>For AI answers, the server sends your question, up to six earlier exchanges and the public page you have open (its name and published text) through OpenRouter to a model provider with zero data retention routing enabled. Please leave private information out. The guide can look up public work and show pages. It cannot submit your contact form.</p>
						<p>We measure response times, tool use, tour activity and errors. Guide analytics exclude message text. To limit abuse, short-lived counters in Upstash Redis use a daily hash of your network address.</p>
					</>
				},
				{
					heading: "Text messaging (SMS)",
					body: (
						<>
							<p>
								Mobile numbers and SMS opt-in consent are used only to send the messages the recipient asked for:
								replies to their texts, reminders, and status alerts.
							</p>
							<p>
								No mobile information will be shared with third parties or affiliates for marketing or promotional
								purposes. Text messaging originator opt-in data and consent will not be shared with any third party,
								except service providers (such as our SMS carrier, Twilio) needed to deliver the messages.
							</p>
						</>
					)
				},
				{
					heading: "Opting out",
					body: (
						<p>
							Reply STOP to any message to stop receiving texts, or HELP for help. You can also email
							spragginsdesigns@gmail.com.
						</p>
					)
				},
				{
					heading: "Contact",
					body: <p>Questions about this policy: spragginsdesigns@gmail.com.</p>
				}
			]}
		/>
	);
}
