import type { Metadata } from "next";
import LegalPage from "@/components/legal/LegalPage";

export const metadata: Metadata = {
	title: "Tab Sweep Privacy | Spraggins Designs",
	description: "How the Tab Sweep Chrome extension and its desktop helper handle saved tab groups.",
	alternates: { canonical: "https://www.spragginsdesigns.xyz/privacy/tab-sweep" }
};

export default function TabSweepPrivacy() {
	return (
		<LegalPage
			eyebrow="Spraggins Designs"
			title="Tab Sweep privacy"
			updated="December 8, 2026"
			intro={<p>Austin Spraggins makes Tab Sweep. The Chrome extension and its desktop helper process your group names on your computer. Neither sends them to Spraggins Designs or to an analytics service.</p>}
			sections={[
				{
					heading: "What the extension reads",
					body: <p>The review page asks the local helper for the names in Chrome’s saved group menu. If you enable renaming, the extension also reads open groups, their colors, and their positions so you can pick the right one. It keeps the list and your proposed name in memory while you use it.</p>
				},
				{
					heading: "What the helper can change",
					body: <p>The helper uses Windows UI Automation or macOS Accessibility to operate Chrome’s menus when you review groups or choose to delete them. Deletion closes the tabs in those groups. If you sync tab groups, Chrome can carry deletions and name changes to your other devices.</p>
				},
				{
					heading: "Your controls",
					body: <p>On Windows, uninstall Tab Sweep Helper in Settings → Apps. On Mac, turn off its access in privacy settings. You can remove the extension in Chrome. The <a className="underline" href="https://github.com/spragginsdesigns/tab-sweep#uninstall">uninstall guide</a> covers both platforms. For privacy questions, <a className="underline" href="/#contact">contact Austin</a>.</p>
				}
			]}
		/>
	);
}
