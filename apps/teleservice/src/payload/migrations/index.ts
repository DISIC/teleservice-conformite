import * as migration_20260615_090827_baseline from './20260615_090827_baseline';
import * as migration_20260615_092832_drop_audit_is_realised_default from './20260615_092832_drop_audit_is_realised_default';
import * as migration_20260615_134751 from './20260615_134751';
import * as migration_20260907_100108_app_kind_optional from './20260907_100108_app_kind_optional';
import * as migration_20260907_125149_first_published_at from './20260907_125149_first_published_at';
import * as migration_20260917_094822_settings_global from './20260917_094822_settings_global';
import * as migration_20260917_122400_faq_answer_richtext from './20260917_122400_faq_answer_richtext';
import * as migration_20260921_090533_first_visited_at from './20260921_090533_first_visited_at';
import * as migration_20260921_142918_blocking_elements from './20260921_142918_blocking_elements';
import * as migration_20260922_151414_declaration_domain from './20260922_151414_declaration_domain';
import * as migration_20261016_101921_relax_action_plan_rows from './20261016_101921_relax_action_plan_rows';
import * as migration_20261116_100000_clear_manual_draft_first_published_at from './20261116_100000_clear_manual_draft_first_published_at';
import * as migration_20261124_105049_deposited_vocabulary from './20261124_105049_deposited_vocabulary';
import * as migration_20261124_105644_link_verified_at from './20261124_105644_link_verified_at';
import * as migration_20261201_125717_add_audit_is_internal from './20261201_125717_add_audit_is_internal';
import * as migration_20261202_135931_admins_reset_password_requested_at from './20261202_135931_admins_reset_password_requested_at';
import * as migration_20261202_142401_users_image from './20261202_142401_users_image';
import * as migration_20261211_104259_declaration_slug from './20261211_104259_declaration_slug';

export const migrations = [
  {
    up: migration_20260615_090827_baseline.up,
    down: migration_20260615_090827_baseline.down,
    name: '20260615_090827_baseline',
  },
  {
    up: migration_20260615_092832_drop_audit_is_realised_default.up,
    down: migration_20260615_092832_drop_audit_is_realised_default.down,
    name: '20260615_092832_drop_audit_is_realised_default',
  },
  {
    up: migration_20260615_134751.up,
    down: migration_20260615_134751.down,
    name: '20260615_134751',
  },
  {
    up: migration_20260907_100108_app_kind_optional.up,
    down: migration_20260907_100108_app_kind_optional.down,
    name: '20260907_100108_app_kind_optional',
  },
  {
    up: migration_20260907_125149_first_published_at.up,
    down: migration_20260907_125149_first_published_at.down,
    name: '20260907_125149_first_published_at',
  },
  {
    up: migration_20260917_094822_settings_global.up,
    down: migration_20260917_094822_settings_global.down,
    name: '20260917_094822_settings_global',
  },
  {
    up: migration_20260917_122400_faq_answer_richtext.up,
    down: migration_20260917_122400_faq_answer_richtext.down,
    name: '20260917_122400_faq_answer_richtext',
  },
  {
    up: migration_20260921_090533_first_visited_at.up,
    down: migration_20260921_090533_first_visited_at.down,
    name: '20260921_090533_first_visited_at',
  },
  {
    up: migration_20260921_142918_blocking_elements.up,
    down: migration_20260921_142918_blocking_elements.down,
    name: '20260921_142918_blocking_elements',
  },
  {
    up: migration_20260922_151414_declaration_domain.up,
    down: migration_20260922_151414_declaration_domain.down,
    name: '20260922_151414_declaration_domain',
  },
  {
    up: migration_20261016_101921_relax_action_plan_rows.up,
    down: migration_20261016_101921_relax_action_plan_rows.down,
    name: '20261016_101921_relax_action_plan_rows',
  },
  {
    up: migration_20261116_100000_clear_manual_draft_first_published_at.up,
    down: migration_20261116_100000_clear_manual_draft_first_published_at.down,
    name: '20261116_100000_clear_manual_draft_first_published_at',
  },
  {
    up: migration_20261124_105049_deposited_vocabulary.up,
    down: migration_20261124_105049_deposited_vocabulary.down,
    name: '20261124_105049_deposited_vocabulary',
  },
  {
    up: migration_20261124_105644_link_verified_at.up,
    down: migration_20261124_105644_link_verified_at.down,
    name: '20261124_105644_link_verified_at',
  },
  {
    up: migration_20261201_125717_add_audit_is_internal.up,
    down: migration_20261201_125717_add_audit_is_internal.down,
    name: '20261201_125717_add_audit_is_internal',
  },
  {
    up: migration_20261202_135931_admins_reset_password_requested_at.up,
    down: migration_20261202_135931_admins_reset_password_requested_at.down,
    name: '20261202_135931_admins_reset_password_requested_at',
  },
  {
    up: migration_20261202_142401_users_image.up,
    down: migration_20261202_142401_users_image.down,
    name: '20261202_142401_users_image',
  },
  {
    up: migration_20261211_104259_declaration_slug.up,
    down: migration_20261211_104259_declaration_slug.down,
    name: '20261211_104259_declaration_slug'
  },
];
