"use client";

import { fr } from "@codegouvfr/react-dsfr";
import Image, { type StaticImageData } from "next/image";
import { tss } from "tss-react";
import ellipse from "../../assets/ellipse.svg";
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

// Proportions of the DSFR illustration: a 216px disc over a 152×256 half-ellipse, pictogram at 120px.
const ELLIPSE_WIDTH_RATIO = 152 / 216;
const ELLIPSE_HEIGHT_RATIO = 256 / 216;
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
			<span className={classes.ellipse} aria-hidden="true" />
		</div>
	);
}

const rem = (px: number) => `${px / 16}rem`;

const useStyles = tss
	.withName({ PictogramIllustration })
	.withParams<{ size: number; ellipseColor?: string }>()
	.create(({ size, ellipseColor }) => ({
		root: {
			display: "inline-flex",
			alignItems: "center",
			flexShrink: 0,
		},
		disc: {
			position: "relative",
			zIndex: 1,
			display: "flex",
			alignItems: "center",
			justifyContent: "center",
			flexShrink: 0,
			width: rem(size),
			height: rem(size),
			marginRight: rem(-size / 2),
			fontSize: rem(size * PICTOGRAM_RATIO),
			borderRadius: "50%",
			backgroundColor: fr.colors.decisions.background.default.grey.default,
		},
		image: {
			width: "60%",
			height: "auto",
			objectFit: "contain",
		},
		ellipse: {
			display: "block",
			flexShrink: 0,
			width: rem(size * ELLIPSE_WIDTH_RATIO),
			height: rem(size * ELLIPSE_HEIGHT_RATIO),
			backgroundColor: ellipseColor,
			maskImage: `url(${ellipse.src})`,
			maskRepeat: "no-repeat",
			maskSize: "contain",
			maskPosition: "center",
		},
	}));
