import { TRPCClientError } from "@trpc/client";
import { useEffect, useRef, useState } from "react";
import { appKindPictograms } from "~/components/declaration/appKindPictograms";
import { handleFormSubmit } from "~/components/form/handleFormSubmit";
import { DUPLICATE_SITE_MESSAGE } from "~/domain/declaration/siteUrl";
import { useAppForm } from "~/forms/context";
import {
	manualKindSchema,
	manualNameSchema,
	type ZManualKind,
	type ZManualName,
} from "~/forms/declaration/manualCreationSchema";
import { submitFormOptions } from "~/forms/formOptions";
import { isHttpUrl } from "~/forms/rules";
import { api } from "~/lib/api";
import { appKindOptions, mobilePlatformOptions } from "~/payload/selectOptions";
import { Actions } from "./Actions";

const nameDefaults: ZManualName = { name: "" };
const kindDefaults: ZManualKind = {
	kind: undefined,
	url: "",
	mobilePlatform: undefined,
};

export type ManualStep = "name" | "kind";

export function ManualPath({
	step,
	onStepChange,
	onCreated,
}: {
	step: ManualStep;
	onStepChange: (step: ManualStep) => void;
	onCreated: (declarationId: number) => void;
}) {
	const [name, setName] = useState("");
	// Each step replaces the button that had focus: focus lands on its first field.
	const container = useRef<HTMLDivElement>(null);
	const hasChangedStep = useRef(false);
	useEffect(() => {
		if (!hasChangedStep.current) return;
		container.current
			?.querySelector<HTMLInputElement>("input:not([type=hidden])")
			?.focus();
	}, [step]);
	const goTo = (next: ManualStep) => {
		hasChangedStep.current = true;
		onStepChange(next);
	};

	return (
		<div ref={container}>
			{step === "name" ? (
				<NameStep
					defaultName={name}
					onContinue={(value) => {
						setName(value);
						goTo("kind");
					}}
				/>
			) : (
				<KindStep
					name={name}
					onBack={() => goTo("name")}
					onCreated={onCreated}
				/>
			)}
		</div>
	);
}

function NameStep({
	defaultName,
	onContinue,
}: {
	defaultName: string;
	onContinue: (name: string) => void;
}) {
	const form = useAppForm({
		...submitFormOptions(
			{ ...nameDefaults, name: defaultName },
			manualNameSchema,
		),
		onSubmit: ({ value }) => onContinue(value.name.trim()),
	});

	return (
		<form onSubmit={handleFormSubmit(form)} noValidate>
			<form.AppField name="name">
				{(field) => (
					<field.TextField
						label="Nom du service numérique concerné"
						hintText={
							<>
								Il sera utilisé pour nommer votre déclaration.
								<br />
								Exemples : Demande de logement social, Service public.fr, Outil
								de gestion des congés
							</>
						}
						required
					/>
				)}
			</form.AppField>
			<Actions />
		</form>
	);
}

function KindStep({
	name,
	onBack,
	onCreated,
}: {
	name: string;
	onBack: () => void;
	onCreated: (declarationId: number) => void;
}) {
	const utils = api.useUtils();
	const { mutateAsync, isPending } = api.declaration.createManual.useMutation({
		onSuccess: (result) => onCreated(result.data),
	});

	// A failed lookup lets the submit through: the server refuses a duplicate site anyway.
	const duplicateSiteIssue = async ({ value }: { value: string }) => {
		if (!isHttpUrl(value)) return undefined;
		const duplicate = await utils.declaration.isSiteAlreadyDeposited
			.fetch({ url: value })
			.catch(() => false);
		return duplicate ? { message: DUPLICATE_SITE_MESSAGE } : undefined;
	};

	const form = useAppForm({
		...submitFormOptions(kindDefaults, manualKindSchema),
		onSubmit: async ({ value }) => {
			if (!value.kind) return;
			try {
				await mutateAsync({
					name,
					kind: value.kind,
					url: value.kind === "website" ? value.url : undefined,
					mobilePlatform:
						value.kind === "mobile_app" ? value.mobilePlatform : undefined,
				});
			} catch (error) {
				if (
					!(error instanceof TRPCClientError) ||
					error.data?.code !== "CONFLICT"
				)
					throw error;
				form.setFieldMeta("url", (meta) => ({
					...meta,
					isTouched: true,
					errorMap: {
						...meta.errorMap,
						onServer: { message: DUPLICATE_SITE_MESSAGE },
					},
				}));
			}
		},
	});

	const clearUrlErrors = () =>
		form.setFieldMeta("url", (meta) => ({ ...meta, errorMap: {} }));

	return (
		<form onSubmit={handleFormSubmit(form)} noValidate>
			<form.AppField name="kind">
				{(field) => (
					<field.RichRadioField
						label="Type de service"
						options={appKindOptions
							.filter((option) => option.value !== "other")
							.map((option) => {
								const Pictogram = appKindPictograms[option.value];
								return {
									...option,
									illustration: <Pictogram fontSize="3rem" />,
								};
							})}
						onOptionChange={() => {
							form.setFieldValue("url", "");
							form.setFieldValue("mobilePlatform", undefined);
							clearUrlErrors();
						}}
						required
					/>
				)}
			</form.AppField>
			<form.Subscribe selector={(store) => store.values.kind}>
				{(kind) => {
					switch (kind) {
						case "mobile_app":
							return (
								<form.AppField name="mobilePlatform">
									{(field) => (
										<field.SelectField
											label="Plateforme mobile"
											placeholder="Sélectionnez une plateforme"
											options={[...mobilePlatformOptions]}
											required
										/>
									)}
								</form.AppField>
							);
						case "website":
							return (
								<form.AppField
									name="url"
									validators={{
										onBlurAsync: duplicateSiteIssue,
										onSubmitAsync: duplicateSiteIssue,
									}}
									listeners={{ onChange: clearUrlErrors }}
								>
									{(field) => (
										<field.TextField
											label="URL de la page d’accueil du site concerné"
											nativeInputProps={{ type: "url" }}
											hintText="Format attendu : https://www.monservice.gouv.fr"
											required
										/>
									)}
								</form.AppField>
							);
						default:
							return null;
					}
				}}
			</form.Subscribe>
			<Actions disabled={isPending} onBack={onBack} />
		</form>
	);
}
