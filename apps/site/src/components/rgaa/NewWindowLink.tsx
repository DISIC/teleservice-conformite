import type { AnchorHTMLAttributes } from "react";

// The DSFR marks a link opening a new window with its external icon; the title announces it to screen readers.
export const newWindowLinkProps = (text: string) => ({
	target: "_blank",
	rel: "noopener external",
	title: `${text} - nouvelle fenêtre`,
});

type NewWindowLinkProps = Omit<
	AnchorHTMLAttributes<HTMLAnchorElement>,
	"children" | "target" | "rel" | "title"
> & { href: string; children: string };

export default function NewWindowLink({
	children,
	...props
}: NewWindowLinkProps) {
	return (
		<a {...props} {...newWindowLinkProps(children)}>
			{children}
		</a>
	);
}
