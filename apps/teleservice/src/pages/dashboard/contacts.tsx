import type { GetServerSideProps, InferGetServerSidePropsType } from "next";
import { LibraryPage } from "~/components/library/LibraryPage";
import type { Entity } from "~/payload/payload-types";
import { loadEntityForPage } from "~/lib/server-guards";

export default function ContactsPage({
	entity,
}: InferGetServerSidePropsType<typeof getServerSideProps>) {
	return <LibraryPage kind="contact" entityName={entity.name} />;
}

export const getServerSideProps = (async (context) => {
	const { session, entity } = await loadEntityForPage(context);

	if (!session) return { redirect: { destination: "/", permanent: false } };
	if (!entity)
		return {
			redirect: { destination: "/dashboard/declarations", permanent: false },
		};

	return { props: { entity } };
}) satisfies GetServerSideProps<{ entity: Entity }>;
