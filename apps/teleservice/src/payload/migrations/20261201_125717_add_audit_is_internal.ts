import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "declarations" ADD COLUMN "audit_is_internal" boolean;
  ALTER TABLE "_declarations_v" ADD COLUMN "version_audit_is_internal" boolean;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "declarations" DROP COLUMN "audit_is_internal";
  ALTER TABLE "_declarations_v" DROP COLUMN "version_audit_is_internal";`)
}
