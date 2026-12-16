import { ReadOnlyField } from "~/components/form/fields/ReadOnlyField";
import type { Contact } from "~/payload/payload-types";

export function ContactItemBody({ item }: { item: Contact }) {
	return (
		<>
			<ReadOnlyField label="Email" value={item.email ?? ""} />
			<ReadOnlyField
				label="URL du formulaire de contact"
				value={item.url ?? ""}
				link
			/>
		</>
	);
}
