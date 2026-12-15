import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "declarations" ADD COLUMN "hash" varchar;
  ALTER TABLE "_declarations_v" ADD COLUMN "version_hash" varchar;
  UPDATE "declarations" SET "hash" = left(encode(sha256(convert_to("id"::text || ':' || coalesce("name", ''), 'UTF8')), 'hex'), 16);
  UPDATE "_declarations_v" v SET "version_hash" = d."hash" FROM "declarations" d WHERE v."parent_id" = d."id";
  CREATE UNIQUE INDEX "declarations_hash_idx" ON "declarations" USING btree ("hash");
  CREATE INDEX "_declarations_v_version_version_hash_idx" ON "_declarations_v" USING btree ("version_hash");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP INDEX "declarations_hash_idx";
  DROP INDEX "_declarations_v_version_version_hash_idx";
  ALTER TABLE "declarations" DROP COLUMN "hash";
  ALTER TABLE "_declarations_v" DROP COLUMN "version_hash";`)
}
