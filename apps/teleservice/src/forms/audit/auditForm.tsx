import { Badge } from "@codegouvfr/react-dsfr/Badge";
import Compass from "@codegouvfr/react-dsfr/picto/Compass";
import Error from "@codegouvfr/react-dsfr/picto/Error";
import { Part } from "~/components/form/Part";
import { ReadOnlyField } from "~/components/form/fields/ReadOnlyField";
import { AuditNotice } from "~/components/ui/AuditNotice";
import { rgaaVersionOptions } from "~/payload/selectOptions";
import { withForm } from "../context";
import {
	auditGeneralFormOptions,
	auditContentsFormOptions,
	auditNonConformitiesFormOptions,
	auditToolsFormOptions,
} from "./auditSchema";
import { DATE_FORMAT_HINT, MIN_DATE, todayIsoDate } from "~/forms/rules";
import type { RgaaVersion } from "~/domain/declaration/rgaaVersion";
import { newTabLinkProps } from "~/lib/newTabLink";

// A Sub-section that requires a realised audit stays in the SideMenu but has nothing to fill.
function AuditNotRealisedNotice() {
	return (
		<AuditNotice Pictogram={Error} heading="Aucun audit n’a été réalisé.">
			<span>
				En l’absence d’audit de conformité, cette rubrique n’est pas applicable.
				S’il n’existe{" "}
				<strong>aucun résultat d’audit en cours de validité</strong> permettant
				de mesurer le respect des critères, le service est{" "}
				<strong>non conforme</strong>.
			</span>
		</AuditNotice>
	);
}

function WhyAuditNotice() {
	return (
		<AuditNotice
			Pictogram={Compass}
			heading="Pourquoi faire un audit d’accessibilité ?"
		>
			<span>
				S’il n’existe{" "}
				<strong>aucun résultat d’audit en cours de validité</strong> permettant
				de mesurer le respect des critères, le service est{" "}
				<strong>non conforme</strong>.
			</span>
		</AuditNotice>
	);
}

function AuditRealisedBadge({ isRealised }: { isRealised: boolean }) {
	return isRealised ? (
		<Badge as="span" severity="success" noIcon small>
			Audit réalisé
		</Badge>
	) : (
		<Badge as="span" severity="warning" small>
			Non réalisé
		</Badge>
	);
}

export const AuditGeneralForm = withForm({
	...auditGeneralFormOptions,
	props: { readOnly: false, rgaa5Only: false },
	render: function Render({ form, readOnly, rgaa5Only }) {
		return (
			<form.Subscribe selector={(state) => state.values.isAuditRealised}>
				{(isAuditRealised) => (
					<Part
						readOnly={readOnly}
						title="Audit d’accessibilité du service numérique"
						titleAside={
							readOnly &&
							isAuditRealised !== undefined && (
								<AuditRealisedBadge isRealised={isAuditRealised} />
							)
						}
						grid={!(readOnly && isAuditRealised === false)}
					>
						{!readOnly && (
							<form.AppField name="isAuditRealised">
								{(field) => (
									<field.RadioField
										legend="Avez-vous réalisé un audit d’accessibilité de votre service numérique ?"
										hintText="Un audit d’accessibilité évalue votre service numérique selon le RGAA afin d’identifier les non-conformités et les points à améliorer. Il peut être réalisé par un prestataire externe."
										options={[
											{ label: "Oui", value: true },
											{ label: "Non", value: false },
										]}
										required
									/>
								)}
							</form.AppField>
						)}
						{readOnly && isAuditRealised === false && <WhyAuditNotice />}
						{isAuditRealised === true && (
							<>
								<form.AppField name="date">
									{(field) => (
										<field.TextField
											label={`Date de réalisation de l'audit ${!readOnly ? "(facultatif)" : ""}`}
											hintText={
												<>
													La date ne peut pas être postérieure à la date du
													jour.
													<br />
													{DATE_FORMAT_HINT}
												</>
											}
											nativeInputProps={{
												type: "date",
												min: MIN_DATE,
												max: todayIsoDate(),
											}}
											readOnlyField={readOnly}
											readOnlyPlaceholder="Non renseignée"
										/>
									)}
								</form.AppField>
								{readOnly ? (
									<form.Subscribe
										selector={(state) =>
											[
												state.values.isInternal,
												state.values.realisedBy,
											] as const
										}
									>
										{([isInternal, realisedBy]) => (
											<ReadOnlyField
												label="Service ou entité ayant réalisé l’audit"
												value={
													isInternal && realisedBy
														? `En interne, par ${realisedBy}`
														: (realisedBy ?? "")
												}
											/>
										)}
									</form.Subscribe>
								) : (
									<>
										<form.AppField name="isInternal">
											{(field) => (
												<field.RadioField
													legend="L’audit a-t-il été réalisé en interne ?"
													options={[
														{ label: "Oui", value: true },
														{ label: "Non", value: false },
													]}
													required
												/>
											)}
										</form.AppField>
										<form.AppField name="realisedBy">
											{(field) => (
												<field.TextField
													label="Service ou entité ayant réalisé l’audit"
													hintText="Exemple : Agence Audit, Service de la Direction générale xxx"
													required
												/>
											)}
										</form.AppField>
									</>
								)}
								<form.AppField name="rgaa_version">
									{(field) => (
										<field.RadioField
											legend="Version du RGAA utilisée"
											options={rgaaVersionOptions.map((option) => ({
												label: option.label,
												value: option.value,
												nativeInputProps: {
													disabled: rgaa5Only && option.value !== "rgaa_5",
												},
											}))}
											readOnlyField={readOnly}
											required
										/>
									)}
								</form.AppField>
								<form.Subscribe selector={(state) => state.values.rgaa_version}>
									{(rgaaVersion) =>
										rgaaVersion === "rgaa_5" && (
											<form.AppField name="hasBlockingElements">
												{(field) => (
													<field.RadioField
														legend={
															readOnly
																? "Points bloquants"
																: "L’audit a-t-il remonté des éléments bloquants ?"
														}
														options={
															readOnly
																? [
																		{
																			label: "Présence de points bloquants",
																			value: true,
																		},
																		{
																			label: "Absence de points bloquants",
																			value: false,
																		},
																	]
																: [
																		{ label: "Oui", value: true },
																		{ label: "Non", value: false },
																	]
														}
														readOnlyField={readOnly}
														required
													/>
												)}
											</form.AppField>
										)
									}
								</form.Subscribe>
								<form.AppField name="rate">
									{(field) => (
										<field.NumberField
											label={
												readOnly
													? "Pourcentage de critères du RGAA respectés"
													: "Taux de conformité global"
											}
											hintText={
												<>
													Indiquez le pourcentage de critères du RGAA respectés
													<br />
													Format attendu : le nombre seul, sans le signe
													pourcentage. Exemple : 83 ou 83,45.
												</>
											}
											nativeInputProps={{ min: 0, max: 100 }}
											readOnlyField={readOnly}
											required
										/>
									)}
								</form.AppField>
							</>
						)}
					</Part>
				)}
			</form.Subscribe>
		);
	},
});

export const ToolsForm = withForm({
	...auditToolsFormOptions,
	props: { readOnly: false, showNotice: false, showUsedTools: true },
	render: function Render({ form, readOnly, showNotice, showUsedTools }) {
		if (showNotice) return <AuditNotRealisedNotice />;
		return (
			<>
				{showUsedTools && (
					<>
						<Part readOnly={readOnly} title="Technologies" grid={false}>
							<form.AppField name="technologies">
								{(field) => (
									<field.BulletListField
										label="Liste des technologies utilisées pour la réalisation du site"
										hintText="Une technologie par ligne, précédée d’un tiret."
										examples={["HTML5", "CSS3", "JavaScript"]}
										readOnlyField={readOnly}
										required
									/>
								)}
							</form.AppField>
						</Part>
						<Part readOnly={readOnly} title="Outils d'assistances" grid={false}>
							<form.AppField name="usedTools">
								{(field) => (
									<field.BulletListField
										label="Liste des outils utilisés pour évaluer l’accessibilité"
										hintText="Un outil par ligne, précédé d’un tiret."
										examples={["WAVE", "NVDA", "Web Developer Toolbar"]}
										readOnlyField={readOnly}
										required
									/>
								)}
							</form.AppField>
						</Part>
					</>
				)}
				<Part readOnly={readOnly} title="Environnements de tests" grid={false}>
					<form.AppField name="testEnvironments">
						{(field) => (
							<field.BulletListField
								label="Liste des environnements utilisés pour évaluer l’accessibilité"
								hintText="Un environnement par ligne, précédé d’un tiret."
								examples={["NVDA (Firefox)", "VoiceOver (Safari, macOS)"]}
								readOnlyField={readOnly}
								required
							/>
						)}
					</form.AppField>
				</Part>
			</>
		);
	},
});

export const CompliantElementsForm = withForm({
	...auditContentsFormOptions,
	props: { readOnly: false, showNotice: false },
	render: function Render({ form, readOnly, showNotice }) {
		if (showNotice) return <AuditNotRealisedNotice />;
		return (
			<Part
				readOnly={readOnly}
				title={
					readOnly
						? "Liste des pages de l’échantillon ayant fait l’objet de la vérification de conformité"
						: undefined
				}
				grid={false}
			>
				<form.AppField name="compliantElements">
					{(field) => (
						<field.TextField
							label={
								!readOnly
									? "Liste des pages de l’échantillon ayant fait l’objet de la vérification de conformité"
									: undefined
							}
							textArea
							nativeTextAreaProps={{ rows: 6 }}
							hintText={
								<>
									Renseignez le nom de chaque page. Pour un site web, renseignez
									également l’URL.
									<br /> L’URL reste facultative pour un intranet, extranet ou
									si elle ne peut pas être communiquée pour des raisons de
									sécurité.
									<br />
									<em>Exemple : Accueil - https://www.nomdelapage/accueil</em>
								</>
							}
							readOnlyField={readOnly}
							required
						/>
					)}
				</form.AppField>
			</Part>
		);
	},
});

const NON_CONFORMITIES_HINT = (
	<>
		Précisez les points non conformes et leur volume en utilisant les mentions
		“quelques / la plupart des / aucun(e)”. Vous pouvez trouver ces informations
		dans votre déclaration existante ou votre audit.
		<br />
		<em>
			Exemples : aucune image n’a de texte équivalent, quelques vidéos n’ont pas
			de sous-titres.
		</em>
	</>
);

export const NonCompliantElementsForm = withForm({
	...auditNonConformitiesFormOptions,
	props: {
		readOnly: false,
		showNotice: false,
		showNonConformities: true,
		showBlockingElements: false,
		rgaaVersion: "rgaa_4" as RgaaVersion,
	},
	render: function Render({
		form,
		readOnly,
		showNotice,
		showNonConformities,
		showBlockingElements,
		rgaaVersion,
	}) {
		if (showNotice) return <AuditNotRealisedNotice />;
		// RGAA 5 splits non-conformities into blocking and non-blocking ones.
		const isRgaa5 = rgaaVersion === "rgaa_5";
		return (
			<>
				{(showNonConformities || showBlockingElements) && (
					<Part readOnly={readOnly} title="Non-conformités" grid={false}>
						{showBlockingElements && (
							<form.AppField name="blockingElements">
								{(field) => (
									<field.TextField
										label="Bloquantes"
										textArea
										nativeTextAreaProps={{ rows: 6 }}
										hintText="Décrivez les éléments qui empêchent totalement l’utilisation du service."
										readOnlyField={readOnly}
										required
									/>
								)}
							</form.AppField>
						)}
						{showNonConformities && (
							<form.AppField name="nonCompliantElements">
								{(field) => (
									<field.TextField
										label={
											isRgaa5
												? `Non bloquantes${readOnly ? "" : " (facultatif)"}`
												: readOnly
													? undefined
													: "Détail des non-conformités (facultatif)"
										}
										textArea
										nativeTextAreaProps={{ rows: 6 }}
										hintText={
											isRgaa5 ? (
												<>
													Décrivez les éléments non conformes et non bloquants.
													<br />
													<em>
														Exemples : vidéo sans transcription, navigation au
														clavier impossible.
													</em>
													<br />
													{NON_CONFORMITIES_HINT}
												</>
											) : (
												<>
													Décrivez les éléments non conformes qui empêchent
													l’utilisation correcte du service.
													<br />
													<em>
														Exemples : vidéo sans transcription, navigation au
														clavier impossible.
													</em>
													<br />
													{NON_CONFORMITIES_HINT}
												</>
											)
										}
										readOnlyField={readOnly}
									/>
								)}
							</form.AppField>
						)}
					</Part>
				)}
				<Part readOnly={readOnly} title="Dérogations" grid={false}>
					<form.AppField name="optionalElements">
						{(field) => (
							<field.TextField
								label={
									!readOnly
										? "Éléments non soumis à l’obligation d’accessibilité (si concerné)"
										: "Contenus non soumis à l’obligation d’accessibilité"
								}
								textArea
								nativeTextAreaProps={{ rows: 6 }}
								hintText={
									<>
										<a
											href="https://accessibilite.numerique.gouv.fr/obligations/champ-application/"
											{...newTabLinkProps(
												"Liste des contenus non soumis à l’obligation d’accessibilité",
											)}
										>
											Liste des contenus non soumis à l’obligation
											d’accessibilité
										</a>
										<br />
										Format attendu : Listez les éléments exemptés les uns à la
										suite des autres
									</>
								}
								readOnlyField={readOnly}
							/>
						)}
					</form.AppField>
					<form.AppField name="disproportionnedCharge">
						{(field) => (
							<field.TextField
								label={
									!readOnly
										? "Éléments avec dérogation pour charge disproportionnée (si concerné)"
										: "Dérogations pour charge disproportionnée"
								}
								hintText={
									<>
										<a
											href="https://accessibilite.numerique.gouv.fr/obligations/champ-application/"
											{...newTabLinkProps(
												"Qu’est-ce qu’une charge disproportionnée ?",
											)}
										>
											Qu’est-ce qu’une charge disproportionnée ?
										</a>
										<br />
										{isRgaa5 ? (
											<>
												Listez la/le/les section(s)/contenu(s)/fonction(s) non
												conforme(s) pour laquelle/lequel/lesquels la dérogation
												pour charge disproportionnée est temporairement
												invoquée, s’il y a lieu, indiquez les solutions
												alternatives accessibles prévues pour fournir les
												informations, y compris des services et des documents,
												aux personnes handicapées.
												<br />
												Puis la justification de l’invocation de la charge
												disproportionnée et/ou un lien.
											</>
										) : (
											<>
												Renseigner, pour chaque élément, son nom, la raison de
												la dérogation et l’alternative accessible proposée.
												<br />
												Exemple : - Carte IGN de la région, trop complexe et
												couteux à rendre accessible. Alternative : Application
												mobile avec lecture du relief
											</>
										)}
									</>
								}
								textArea
								nativeTextAreaProps={{ rows: 6 }}
								readOnlyField={readOnly}
							/>
						)}
					</form.AppField>
				</Part>
			</>
		);
	},
});
