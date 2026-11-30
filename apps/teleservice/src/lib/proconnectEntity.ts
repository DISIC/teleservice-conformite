import { createAuthMiddleware } from "better-auth/api";
import { getPayload } from "payload";
import payloadConfig from "~/payload/payload.config";
import type { Entity } from "~/payload/payload-types";
import { getEntityInfosFromSiret } from "~/lib/sirene";

export const upsertEntityToUser = createAuthMiddleware(async (ctx) => {
	if (ctx.params?.id === "proconnect") {
		const payload = await getPayload({ config: payloadConfig });

		if (!ctx.context.newSession) return;

		const user = await payload.findByID({
			collection: "users",
			id: ctx.context.newSession?.user.id,
			depth: 0,
			select: { siret: true, entity: true },
		});

		if (user?.siret && !user.entity) {
			const entities = await payload.find({
				collection: "entities",
				where: {
					siret: { equals: user.siret },
				},
			});

			if (entities.docs && entities.docs.length > 0) {
				const { id } = entities.docs[0] as Entity;
				await payload.update({
					collection: "users",
					id: user.id,
					data: { entity: id },
				});
			} else {
				const entityInfos = await getEntityInfosFromSiret(user.siret);

				const newEntity = await payload.create({
					collection: "entities",
					data: {
						name: entityInfos.name,
						siret: entityInfos.siret,
					},
				});

				await payload.update({
					collection: "users",
					id: user.id,
					data: { entity: newEntity.id },
				});
			}
		}
	}
});
