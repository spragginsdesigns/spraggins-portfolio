// These are sample events for one subscription, after verification. Periods and
// revisions have the same meaning as in the published sureword-membership example.
export type Notice = {
	period: number;
	revision: number;
	plan: "Free" | "Pro";
	label: string;
};

const renewal: Notice = { period: 2, revision: 1, plan: "Pro", label: "May renewal" };
const refund: Notice = { period: 2, revision: 2, plan: "Free", label: "May refund" };
const reversal: Notice = { period: 2, revision: 3, plan: "Pro", label: "May refund reversed" };

export const sequences: { name: string; notices: Notice[] }[] = [
	{
		name: "A late refund",
		notices: [renewal, refund, reversal, { period: 1, revision: 8, plan: "Free", label: "April refund arrives late" }]
	},
	{
		name: "A late reversal",
		notices: [renewal, refund, { period: 1, revision: 9, plan: "Pro", label: "April reversal arrives late" }]
	},
	{
		name: "A duplicate and a retry",
		notices: [renewal, refund, reversal, { ...reversal, label: "Duplicate reversal" }, { ...refund, label: "May refund sent again" }]
	},
	{
		name: "A new billing period",
		notices: [renewal, refund, { ...renewal, period: 3, label: "June renewal" }]
	}
];

export function replay(notices: Notice[]) {
	let current: Notice | undefined;
	return notices.map(notice => {
		let reason: string;
		if (!current || notice.period > current.period) {
			reason = "A new billing period starts its own revision count.";
			current = notice;
		} else if (notice.period < current.period) {
			reason = "This update belongs to an older billing period. Even a higher revision can’t change the current month.";
		} else if (notice.revision === current.revision) {
			reason = "This update was already applied. Repeating it leaves the plan alone.";
		} else if (notice.revision < current.revision) {
			reason = "A more recent decision for this purchase is already in effect.";
		} else {
			reason = "This is a newer decision for the current purchase. Apply it now.";
			current = notice;
		}
		return { notice, current, reason };
	});
}
