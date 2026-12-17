"use client";

import { fr } from "@codegouvfr/react-dsfr";
import Image, { type StaticImageData } from "next/image";
import { tss } from "tss-react";
import Pictogram, { type PictogramId } from "./Pictogram";

export type IllustrationContent =
	| { pictogram: PictogramId; imageSrc?: never; imageAlt?: never }
	| {
			imageSrc: string | StaticImageData;
			imageAlt?: string;
			pictogram?: never;
	  };

type PictogramIllustrationProps = IllustrationContent & {
	size: number;
	ellipseColor?: string;
	className?: string;
};

// Proportions of the téléservice hero: the disc fills 85% of the halo, a 20px ring on a 224px halo.
const HALO_RATIO = 1 / 0.85;
const HALO_RING_RATIO = 20 / (224 * 0.85);
const PICTOGRAM_RATIO = 120 / 216;

export default function PictogramIllustration({
	size,
	ellipseColor,
	className,
	pictogram,
	imageSrc,
	imageAlt,
}: PictogramIllustrationProps) {
	const { classes, cx } = useStyles({ size, ellipseColor });

	return (
		<div className={cx(classes.root, className)}>
			<div className={classes.disc}>
				{imageSrc ? (
					<Image
						className={classes.image}
						src={imageSrc}
						alt={imageAlt ?? ""}
						width={size}
						height={size}
					/>
				) : (
					pictogram && <Pictogram id={pictogram} fontSize="inherit" />
				)}
			</div>
		</div>
	);
}

const rem = (px: number) => `${px / 16}rem`;

const useStyles = tss
	.withName({ PictogramIllustration })
	.withParams<{ size: number; ellipseColor?: string }>()
	.create(({ size, ellipseColor }) => ({
		root: {
			isolation: "isolate",
			display: "inline-flex",
			alignItems: "center",
			justifyContent: "center",
			flexShrink: 0,
			width: rem(size * HALO_RATIO),
			height: rem(size * HALO_RATIO),
		},
		disc: {
			position: "relative",
			display: "flex",
			alignItems: "center",
			justifyContent: "center",
			flexShrink: 0,
			width: rem(size),
			height: rem(size),
			fontSize: rem(size * PICTOGRAM_RATIO),
			borderRadius: "50%",
			backgroundColor: fr.colors.decisions.background.default.grey.default,
			"&::before": {
				content: '""',
				position: "absolute",
				inset: rem((-size * (HALO_RATIO - 1)) / 2),
				zIndex: -1,
				borderRadius: "50%",
				border: `${rem(size * HALO_RING_RATIO)} solid ${ellipseColor ?? "transparent"}`,
				clipPath: "inset(0 0 0 50%)",
			},
		},
		image: {
			position: "relative",
			width: "60%",
			height: "auto",
			objectFit: "contain",
		},
	}));
