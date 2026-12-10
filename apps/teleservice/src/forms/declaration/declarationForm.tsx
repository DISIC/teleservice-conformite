import { useState } from "react";
import { appKindPictograms } from "~/components/declaration/appKindPictograms";
import { Part } from "~/components/form/Part";
import {
	appKindOptions,
	kindOptions,
	mobilePlatformOptions,
} from "~/payload/selectOptions";
import { DUPLICATE_SITE_MESSAGE } from "~/domain/declaration/siteUrl";
import { DATE_FORMAT_HINT, MIN_DATE, todayIsoDate } from "~/forms/rules";
import { withForm } from "../context";
import { declarationGeneralFormOptions } from "./declarationSchema";

export const DeclarationGeneralForm = withForm({
	...declarationGeneralFormOptions,
	props: {
		readOnly: false,
		showFirstPublishedAt: true,
		isSiteAlreadyDeposited: undefined as
			| ((url: string) => Promise<boolean>)
			| undefined,
	},
	render: function Render({
		form,
		readOnly,
		showFirstPublishedAt,
		isSiteAlreadyDeposited,
	}) {
		const [duplicateUrl, setDuplicateUrl] = useState<string | null>(null);
		return (
			<Part readOnly={readOnly} title="Service numérique concerné">
				{showFirstPublishedAt && (
					<form.AppField name="general.firstPublishedAt">
						{(field) => (
							<field.TextField
								label="Date de publication initiale de la déclaration"
								hintText={
									<>
										Date à laquelle cette déclaration a été publiée pour la
										première fois, quel qu’en soit le support.
										<br />
										La date ne peut pas être postérieure à la date du jour.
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
								required
							/>
						)}
					</form.AppField>
				)}
				<form.AppField name="general.name">
					{(field) => (
						<field.TextField
							label="Nom du service numérique concerné"
							readOnlyField={readOnly}
							hintText={
								<>
									Il sera utilisé pour nommer votre déclaration.
									<br />
									Exemples : Demande de logement social, Service public.fr,
									Outil de gestion des congés
								</>
							}
							required
						/>
					)}
				</form.AppField>
				<form.AppField name="general.domain">
					{(field) => (
						<field.SelectField
							label="Secteur d’activité du service"
							placeholder="Sélectionnez un secteur"
							hint="Cette donnée sera utilisée à des fins de statistiques."
							infoStateMessage="Si vous représentez une agglomération, choisissez “Aucun de ces domaines”"
							readOnlyField={readOnly}
							options={[...kindOptions]}
							required
						/>
					)}
				</form.AppField>
				<form.AppField name="general.kind">
					{(field) => (
						<field.RichRadioField
							label="Type de service"
							readOnlyField={readOnly}
							// "Autre" is display-only: shown on existing declarations, never offered as a choice.
							options={appKindOptions
								.filter((option) => readOnly || option.value !== "other")
								.map((option) => {
									const Pictogram = appKindPictograms[option.value];
									return {
										...option,
										illustration: <Pictogram fontSize="3rem" />,
									};
								})}
							onOptionChange={() => {
								form.setFieldValue("general.url", "");
								form.setFieldValue("general.mobilePlatform", undefined);
							}}
							required
						/>
					)}
				</form.AppField>
				<form.Subscribe selector={(store) => store.values.general?.kind}>
					{(kind) => {
						switch (kind) {
							case "mobile_app":
								return (
									<form.AppField name="general.mobilePlatform">
										{(field) => (
											<field.SelectField
												label="Plateforme mobile"
												placeholder="Sélectionnez une plateforme"
												readOnlyField={readOnly}
												options={[...mobilePlatformOptions]}
												required
											/>
										)}
									</form.AppField>
								);
							case "website":
								return (
									<form.AppField
										name="general.url"
										listeners={{
											onBlur: async ({ value }) => {
												const duplicate =
													!!value &&
													!!(await isSiteAlreadyDeposited?.(value).catch(
														() => false,
													));
												setDuplicateUrl(duplicate ? value : null);
											},
										}}
									>
										{(field) => (
											<field.TextField
												label="URL de la page d’accueil du site concerné"
												nativeInputProps={{ type: "url " }}
												hintText="Format attendu : https://www.monservice.gouv.fr"
												readOnlyField={readOnly}
												required
												infoStateMessage={
													duplicateUrl !== null &&
													field.state.value === duplicateUrl
														? DUPLICATE_SITE_MESSAGE
														: undefined
												}
											/>
										)}
									</form.AppField>
								);
							default:
								return null;
						}
					}}
				</form.Subscribe>
			</Part>
		);
	},
});
