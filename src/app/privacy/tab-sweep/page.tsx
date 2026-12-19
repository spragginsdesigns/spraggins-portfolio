import type { Metadata } from "next";
import LegalPage from "@/components/legal/LegalPage";
import { projects } from "@/lib/projects";

export const metadata: Metadata = {
	title: "Tab Sweep Privacy | Spraggins Designs",
	description: "How the Tab Sweep Chrome extension and its optional desktop helper handle your tab groups.",
	alternates: { canonical: "https://www.spragginsdesigns.xyz/privacy/tab-sweep" }
};

export default function TabSweepPrivacy() {
	return (
		<LegalPage
			eyebrow="Spraggins Designs"
			title="Tab Sweep privacy"
			updated="December 19, 2026"
			intro={<p>Austin Spraggins makes Tab Sweep. The Chrome extension keeps what it knows about your tab groups on your computer. It sends nothing to Spraggins Designs or to an analytics service, and it has no account.</p>}
			sections={[
				{
					heading: "What the extension reads",
					body: <p>With tab group access, Tab Sweep reads the names, colors, and positions of your open tab groups so it can list, delete, and rename them. If you turn on closed group cleanup, it also reads the page addresses of grouped tabs and Chrome’s Recently closed list, which is how it finds a group again after it closes. Chrome describes that access as reading your browsing history. Tab Sweep only compares those addresses on your device.</p>
				},
				{
					heading: "What it stores",
					body: <p>Tab Sweep keeps a note of each tab group (its name, color, and page addresses) and your automatic deletion rule in the extension’s own storage on your device. A note about a closed group is removed when the group is deleted, when you choose Forget these, or after about a month. Tab Sweep doesn’t sync or transmit these notes. Removing the extension erases them.</p>
				},
				{
					heading: "What it can change",
					body: <p>Deleting a group removes it from Chrome and, if you choose, closes its tabs. To delete a closed group, Tab Sweep restores one of its tabs from Recently closed so that Chrome reopens the group for a moment. If you set a rule, groups with a matching name are deleted about a second after they close. If you sync tab groups, Chrome carries deletions and name changes to your other devices.</p>
				},
				{
					heading: "The optional desktop helper",
					body: <p>The <a className="underline" href={projects.tabs.sourceUrl + "#desktop-helper-for-an-old-backlog"}>optional helper</a> can clear older groups, including ones that closed before you enabled cleanup or dropped off Chrome’s Recently closed list. When you open its page and choose to delete, it uses Windows UI Automation or macOS Accessibility to operate Chrome’s Tab groups menu. Group names pass between the extension and the helper on your computer and go nowhere else.</p>
				},
				{
					heading: "Your controls",
					body: <p>You can switch the automatic rule off in Tab Sweep at any time, and you can remove the extension in Chrome. On Windows, uninstall Tab Sweep Helper in Settings → Apps. On Mac, turn off its access in privacy settings. The <a className="underline" href={projects.tabs.sourceUrl + "#uninstall"}>uninstall guide</a> covers both platforms. For privacy questions, <a className="underline" href="/#contact">contact Austin</a>.</p>
				}
			]}
		/>
	);
}
