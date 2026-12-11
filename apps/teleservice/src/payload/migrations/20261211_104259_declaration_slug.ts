import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "declarations" ADD COLUMN "slug" varchar;
  ALTER TABLE "_declarations_v" ADD COLUMN "version_slug" varchar;
  UPDATE "declarations" SET "slug" = left(encode(sha256(convert_to("id"::text || ':' || coalesce("name", ''), 'UTF8')), 'hex'), 16);
  UPDATE "_declarations_v" v SET "version_slug" = d."slug" FROM "declarations" d WHERE v."parent_id" = d."id";
  CREATE UNIQUE INDEX "declarations_slug_idx" ON "declarations" USING btree ("slug");
  CREATE INDEX "_declarations_v_version_version_slug_idx" ON "_declarations_v" USING btree ("version_slug");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP INDEX "declarations_slug_idx";
  DROP INDEX "_declarations_v_version_version_slug_idx";
  ALTER TABLE "declarations" DROP COLUMN "slug";
  ALTER TABLE "_declarations_v" DROP COLUMN "version_slug";`)
}
