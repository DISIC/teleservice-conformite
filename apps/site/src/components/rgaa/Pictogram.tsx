"use client";

import TechnicalError from "@codegouvfr/react-dsfr/picto/TechnicalError";
import type { PictoProps } from "@codegouvfr/react-dsfr/picto/utils/PictoWrapper";
import JusticeScales from "@codegouvfr/react-dsfr/picto/JusticeScales";
import Coding from "@codegouvfr/react-dsfr/picto/Coding";
import Catalog from "@codegouvfr/react-dsfr/picto/Catalog";
import Archive from "@codegouvfr/react-dsfr/picto/Archive";
import Accessibility from "@codegouvfr/react-dsfr/picto/Accessibility";
import Ecosystem from "@codegouvfr/react-dsfr/picto/Ecosystem";
import Warning from "@codegouvfr/react-dsfr/picto/Warning";
import { Bureautique, Mobile, Web } from "./referentielPictograms";

// Pictograms are named, not passed as components: server pages can only hand serialisable props to client components.
const PICTOGRAMS = {
	"technical-error": TechnicalError,
	"justice-scales": JusticeScales,
	coding: Coding,
	catalog: Catalog,
	archive: Archive,
	accessibility: Accessibility,
	ecosystem: Ecosystem,
	warning: Warning,
	web: Web,
	mobile: Mobile,
	bureautique: Bureautique,
};

export type PictogramId = keyof typeof PICTOGRAMS;

export default function Pictogram({
	id,
	...props
}: PictoProps & { id: PictogramId }) {
	const Picto = PICTOGRAMS[id];
	return <Picto {...props} />;
}
