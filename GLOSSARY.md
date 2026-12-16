# Glossary — Téléservice Conformité

Domain glossary and shared vocabulary for this project. Skills like `/grill-with-docs`, `/diagnose`, `/tdd`, and `/improve-codebase-architecture` read this file before exploring the codebase, and use the terms defined here when naming things they produce.

This file starts mostly empty and is filled in lazily by `/grill-with-docs` as terms get pinned down during real work. Don't try to populate it speculatively.

## Glossary

### Declaration

The main entity of the application: an accessibility declaration ("déclaration d'accessibilité") for one digital service of one administration. Materialised by the `declarations` Payload collection.

A Declaration aggregates four pieces of content (its [[section]]s) plus identity fields (name, entity/administration, app_kind, url) and a lifecycle (see [[status]]).

**See also:** [[section]], [[status]], [[declaration-hash]], ADR-0001.

### Declaration hash

The opaque public identifier of a [[declaration]]: 16 hex characters of a SHA-256 over its id and its name at creation (`hash` field). It addresses the preview (`/dashboard/declarations/<hash>/preview`) and the public page (`/declarations/<hash>/publish`); the details page stays addressed by the numeric id. Set once at creation and never recomputed, so a rename or a restored version never breaks a published link. A numeric id in its place is a 404.

**Avoid:** "slug" — reserved for a [[section]]'s URL key. "Public id" — reads as an integer.

### Section

One of the four top-level content areas of a Declaration, surfaced as items in the declaration details page's `SideMenu`:

- **Informations générales** — meta-info about the service (slug `infos`)
- **Audit** — audit results; has no slug of its own — it is a menu-only virtual parent (`SectionParentKey`) reached via its first [[sub-section]] (`audit-general`)
- **Schéma et plans d'action** — multi-year accessibility plan (slug `schema`)
- **Point de contact accessibilité** — contact method for accessibility issues (slug `contact`)

Every Section's content lives on the `declarations` row itself: Infos as top-level fields, Audit/Schéma/Contact as group fields (ADR-0004). Contact and Schéma may additionally reference a [[library|Library]] parent. The URL of the details page encodes the active Section as `?section=<slug>` — see ADR-0001. "Slug" always means this Section key; a Declaration's own URL identifier is its [[declaration-hash]].

**Avoid:** "block" — used colloquially in conversation but not in code.

**See also:** [[sub-section]], ADR-0001.

### Sub-section

One of the four children of the **Audit** Section, surfaced as nested items in the `SideMenu`:

- **Réalisation de l'audit** (slug `audit-general`) — `isAuditRealised`, date, RGAA version, realisedBy, rate, hasBlockingElements (RGAA 5 only)
- **Outils et environnements** (slug `audit-outils`) — usedTools (RGAA 4 only) + testEnvironments
- **Échantillon audité** (slug `audit-contenus`) — compliantElements
- **Non conformités & dérogations** (slug `audit-non-conformites`) — blockingElements (RGAA 5 only, required once the audit reported some), nonCompliantElements, disproportionnedCharge, optionalElements

A Sub-section is a **URL-addressable, independently-saved slice** of the Audit Section: each has its own `?section=<slug>` destination, its own self-contained form, and saves on its own (ADR-0002). It is _not_ a top-level [[section]] — "Audit" is a menu-only **virtual parent** (`SectionParentKey`), reached via `audit-general`; the four Sub-sections are its nested `SideMenu` children, treated in code as ordinary `SectionMeta` carrying `parent: "audit"`.

What makes a Sub-section distinct from a Section is the **data asymmetry**: all four Sub-sections persist into the **single** `audits` row for the Declaration — they are UI slices over one row, never separate rows (see Invariants). The other Sections (Infos/Schéma/Contact) each map to their own entity.

Note: the Sub-section _level_ is the navigational + data grouping described here; it is independent of how the forms are built. ADR-0002 retired the single multi-step audit form in favour of four independent forms — that changed the **form**, not the existence of the Sub-section level. Each Sub-section's body is laid out as one or more [[part]]s.

When `audit.isRealised === false`, only "Réalisation de l'audit" is meaningful; the other three Sub-sections stay visible in the `SideMenu` but display a notice instead of their form (no editable fields or actions) until the audit is marked realised.

**See also:** [[section]], [[part]], [[audit-realise]].

### Part

A titled grouping of one or more related fields **inside** a [[sub-section]]'s body. A Sub-section contains one or more Parts; each Part has its own heading and is visually a self-contained bordered card. In standalone read-only mode each card hosts the Section's Modifier button — several Parts mean several buttons, all entering edit for the whole Section.

Examples: the **Outils et environnements** Sub-section has two Parts — "Outils d'assistances" (`usedTools`) and "Environnements de tests" (`testEnvironments`); an RGAA 5 audit has no tools list, so only the second shows. **Non conformités & dérogations** has two Parts — "Non conformités" (`nonCompliantElements`) and "Dérogations" (`optionalElements` + `disproportionnedCharge`). Single-Part Sub-sections (e.g. **Échantillon audité**) have exactly one Part.

**Avoid:** "block" (conversational only, see Out of scope), "section/sub-section" (reserved for the two higher levels).

**See also:** [[sub-section]].

### Status

The Declaration's lifecycle. **Three values**, walked in order:

| Status        | Meaning                                                                                                        |
| ------------- | -------------------------------------------------------------------------------------------------------------- |
| **Brouillon** | never deposited: no snapshot, no public page                                                                   |
| **Déposée**   | deposited at least once: the declaration passed full validation, a snapshot exists and its public page is live |
| **Publiée**   | Déposée, **and** the platform has verified that the digital service links to that public page                  |

The **dépôt** (action: _déposer_) is what turns a Brouillon into a Déposée Declaration: it validates every Section, takes the snapshot and puts the public page online. The platform's real goal is the next step: knowing that the service actually links to its declaration. That link verification is what makes a Declaration Publiée; until it exists in the product, no Declaration is Publiée.

Publiée is a fact about the **link**, not about the content, and it is the only step that can be lost:

- Editing a Déposée or Publiée Declaration does **not** change its Status: the public page is still live. Whether the row has drifted from its snapshot is a [[declaration-state|Declaration state]] question (**Modifiée**).
- Depositing again keeps a Publiée Declaration Publiée: the public address did not change.
- A later verification that no longer finds the link returns the Declaration to Déposée.

**Avoid:** "Déposer" as the Status name (it is the action; the Status is "Déposée"), "Soumise" / "submitted" (nobody reviews a dépôt), "Validée", "Draft" (use "Brouillon"), "Dirty" (use "Modifiée"), treating Modifiée as a Status, "Publiée" for a Declaration whose link has not been verified. UI badge labels live in `StatusBadge`.

### Editing mode (sequential / standalone)

How the declaration details page presents its [[section]]s for editing. Derived from [[status]], but a distinct concept — it describes _interaction_, not lifecycle.

- **Sequential** — used while the Declaration is **Brouillon** (never deposited). The [[section]]s are chained into one guided walkthrough: every section renders permanently editable (no read-only toggle, no per-section Modifier/Annuler/Enregistrer). Edits **autosave** as they happen (silent on success, a DSFR Alert on failure), so a partially-filled section persists and navigation never blocks. The footer is plain "Suivant" section-to-section movement — it neither saves nor validates. The final section (Contact) ends the walkthrough with a completeness gate ("Prévisualiser la déclaration") that validates _all_ sections against their schemas and surfaces a single, live, page-level error summary (ADR-0006).
- **Standalone** — used once the Declaration has been deposited (**Déposée** or **Publiée**, clean or Modifiée). Each [[section]] is edited on its own, independent of the others (the ADR-0002 model): read-only, every [[part]] card carries a Modifier button (a body without Parts shows it underneath); editing, the footer swaps Précédent/Suivant for Enregistrer/Annuler until the edit is saved or cancelled. Read-only footer navigation is plain section-to-section movement.

The two modes select different behaviors of the same `Section` runtime and `sections/Shell`; the active mode is decided once per page load from `status === "Brouillon"`, and `resolveSectionEditing` turns it into the per-Section behaviour (autosave, starts read-only, terminal deposit gate).

**Distinct from the "nothing to save" signal:** mode answers "how does the whole declaration get edited"; the per-section `hideActions` flag is an orthogonal signal for "this particular section has nothing to save" (e.g. an audit notice when the audit isn't realised). The two compose — a nothing-to-save section in sequential mode still just advances.

**Avoid:** "Wizard" — collides with the retired `MultiStep` audit flow (see Out of scope). "Fill mode" — superseded by "sequential".

### Audit réalisé

The `isAuditRealised` boolean on the Declaration's `audit` group. When `false`, the declarant has stated no audit was actually performed — the rest of the audit fields are not collected. When `true`, the four Audit [[sub-section]]s become applicable.

**See also:** [[sub-section]].

### À compléter / À vérifier

Status badges shown on `SideMenu` items and on the Section's own title (and historically on the Démarche page tiles):

- **À compléter** — the Section's data is missing (e.g. `!declaration.contact`). For Audit, `Réalisation de l'audit` is flagged until the realisation question is answered; the other Sub-sections are flagged per-slice (e.g. an empty `testEnvironments` list for Outils, or an empty `usedTools` list on an RGAA 4 audit) **only once the audit is declared realised** — before that answer they stay quiet. A Section is also flagged whenever the deposit gate would report a missing or invalid required field in it (e.g. an empty service name, a contact with neither email nor URL). The Audit parent is flagged when any of its Sub-sections is.
- **À vérifier** — the Section's `toVerify` flag is `true`, set when content was imported (IA or ARA) and needs human review. Tracked at Section level only; not fanned out to Sub-sections.
- **Non applicable** — the declarant's answers put the Section out of scope, so there is nothing to fill: the three realised-only Audit Sub-sections while the audit is declared "non réalisé". A Skipped [[schema|Schéma]] is _not_ flagged — skipping is a deliberate choice, not a loss of scope.
- **Modifié** — a deposited Declaration's Section whose public content differs from the last dépôt, compared against `depositedContent` slice by slice (`getModifiedSections`). Shown in the SideMenu only; the Audit parent shows it when any Sub-section does. Only what the public snapshot holds counts, so a change it does not carry (a Library link, the contact name) flags nothing. The declaration-level "Modifiée" stays the [[declaration-state|Declaration state]]'s.

**When À compléter appears:** never during the declarant's first pass through the walkthrough — the form is being filled, not repaired, and flagging every untouched field would read as "only these are needed". It appears once they have left the Declaration and come back (their own `firstVisitedAt` on the access right), always outside the walkthrough, where missing data is a regression, and on the first visit of an imported (IA or ARA) Declaration, which is reviewed rather than filled, so what the import missed shows next to **À vérifier**. The rule is `isToCompleteRevealed`; the page hands the answer to the Sections through one React context.

**Single source of presentation:** which sections get a badge is decided by the per-section checks (`isSectionToComplete` / `isSectionToVerify` / `isSectionNotApplicable`), but the badge **label + colours** are not defined here. They come from `SECTION_BADGE` in `state.ts` — a subset of `STATE_PRESENTATION` that references the existing `.badge` objects of the matching [[declaration-state|Declaration state]] (`to-complete`→`incomplete`, `to-verify`→`to-verify`, `modified`→`deposited-modified`; `not-applicable` is a neutral grey pair of its own). This keeps the SideMenu badges and the StateNotice card visually identical (same decision-token colours, same copy) with one source of truth. The per-section badge presentation is _not_ the same axis as `DeclarationState` itself (which is one declaration-wide value); only the presentation triple is shared.

**Avoid:** "À remplir" — older copy, replaced by "À compléter."

### Declaration state

A **derived, presentation-facing** state answering _"what should the declarant do next?"_, surfaced as a single notice card at the top of the [[dashboard editor|Surfaces]]. Distinct from [[status]]: where `Status` is the lifecycle (Brouillon, Déposée, Publiée), `DeclarationState` is a **richer** value that folds the Modifiée split, completeness and import verification on top of it. The two are not the same axis and must not be conflated.

Computed by `getDeclarationState(declaration)`: [[status]] decides first, the `status` column splits a deposited Declaration (Déposée or Publiée) into clean / Modifiée, then the editable branches sub-split by completeness:

| `DeclarationState`     | Reached when                                                  | Maps to [[status]]            |
| ---------------------- | ------------------------------------------------------------- | ----------------------------- |
| `incomplete`           | draft **and** `validateDeclaration()` returns errors          | Brouillon                     |
| `to-verify`            | draft, complete, has unverified imported content (`toVerify`) | Brouillon                     |
| `ready`                | draft, complete, no AI flag                                   | Brouillon                     |
| `deposited-incomplete` | deposited, modified **and** `validateDeclaration()` errors    | Déposée or Publiée (Modifiée) |
| `deposited-modified`   | deposited, modified, complete                                 | Déposée or Publiée (Modifiée) |
| `null` (no notice)     | deposited, unchanged since the last dépôt                     | Déposée or Publiée            |

**Key rule (v2):** the lifecycle decides first (Brouillon or deposited, then clean or Modifiée), then completeness and import verification sub-split the editable branches **symmetrically**. A deposited Declaration **can** become incomplete — removing its Contact or Schema moves it to Modifiée with that Section flagged À compléter (`deposited-incomplete`), and a new dépôt is blocked until completed. The public snapshot is unaffected. Link verification plays no part: a clean Déposée Declaration shows no notice, exactly like a clean Publiée one. _(Supersedes the retired v1 rule "incomplete is Brouillon-only".)_

`to-verify` is reached through the IA and ARA import [[creation-path|Creation paths]] — both create Declarations with `toVerify` Sections.

Does **not** violate the "visible status is a pure function of the row" Invariant: that invariant governs `Status`, which is unchanged. `DeclarationState` is a separate concept layered above it.

Orthogonal to [[obsolescence|Obsolescence]]: an Obsolète Declaration can be clean, Modifiée or incomplete. The notice slot shows the Declaration state notice when there is one; the obsolescence notice fills the `null` case only.

**Avoid:** "StateDeclaration" (reversed word order), "Readiness" (rejected name), reusing "Status" for this — they are different concepts.

**See also:** [[status]], [[à-compléter-à-vérifier|À compléter / À vérifier]].

### Creation path

One of the three ways a Declaration comes into existence, chosen by the declarant in the creation modal opened from Mes déclarations (`/dashboard/declarations`):

- **Manuel** (`fromSource: "manual"`) — declarant supplies only a name; a skeleton Declaration is created and completed via the **sequential** [[editing mode|Editing mode]].
- **Import ARA** (`fromSource: "ara"`) — declarant supplies the URL of an ARA report; its data is fetched from ARA's API and the Declaration is created pre-filled.
- **Import IA** (`fromSource: "ai"`) — declarant supplies the URL of an already-published accessibility declaration page; an LLM (Albert) extracts its content and the Declaration is created pre-filled.

The two **import paths** share one contract: both sources normalize into a single imported-data shape, the Declaration is created entirely server-side in one mutation, and both paths flag their Sections **À vérifier** ([[à-compléter-à-vérifier|À compléter / À vérifier]]) so the declarant reviews imported content before the dépôt. On failure nothing is created; the declarant is offered the Manuel path as fallback. The imported name falls back to the submitted URL's hostname when the source provides none — a Declaration is never created nameless.

The ARA import is intended to be reusable later as an **update** of an existing (deposited) Declaration's audit from a fresh ARA report — same fetch + normalize + transform, update instead of create.

**Avoid:** "contextForm" — legacy name for the creation page's form, retired with the per-path split.

**See also:** [[status]], [[à-compléter-à-vérifier|À compléter / À vérifier]].

### Date de publication initiale

The date a Declaration was **first** made public, wherever that happened — in this téléservice, in ARA, or on an older declaration page being re-entered. Distinct from the audit date (`audit.date`, when the audit was performed) and from the last dépôt date (`deposited_at`, overwritten on every dépôt). It keeps the word "publication" because it names a real-world fact stated by the declarant, not the [[status]] Publiée.

Always required. Its initial value follows the [[creation-path|Creation path]]:

- **Manuel** — defaults to the creation date, which the declarant changes when re-entering an "ancienne déclaration" already published elsewhere.
- **Import ARA / Import IA** — prefilled from the source's publication date when present; otherwise defaults to the creation date, like Manuel.

Shown at the top of the Informations générales [[section]] only while the Declaration has never been deposited: the first dépôt freezes it, and the field disappears from the form afterwards. Never derived from `audit.date`. Plays no part in [[obsolescence|Obsolescence]], which follows the last dépôt date.

**Avoid:** "date de publication" alone — ambiguous with the last dépôt date and with the Status Publiée. "Audit date" — a different fact.

**See also:** [[creation-path|Creation path]], [[status]].

### Obsolescence

The three-year validity axis of a Declaration, read from the **last dépôt** and today's date. Three values, in the order time walks through them:

| Obsolescence         | Reached when                                                                    |
| -------------------- | ------------------------------------------------------------------------------- |
| **Valide**           | Brouillon, or deposited for less than 2 years and 9 months since the last dépôt |
| **Bientôt obsolète** | deposited, within the last 3 months before the deadline                         |
| **Obsolète**         | deposited, deadline passed                                                      |

The **deadline** is the last dépôt date plus three years. Every dépôt, with or without content changes, restarts it; the [[date-de-publication-initiale|Date de publication initiale]], the audit date and link verification play no part: a Déposée Declaration that never becomes Publiée still turns Obsolète. Derived at read time and **never stored**, since it changes by the mere passage of time.

A third axis next to [[status]] (lifecycle) and [[declaration-state|Declaration state]] (next action): it is never folded into either. Status stays Déposée or Publiée underneath an Obsolète Declaration, and the Declaration state keeps answering "what next" — when both a Declaration state notice (Modifié, À compléter) and an obsolescence notice apply, the **Declaration state notice wins**, because it names the blocking action. The obsolescence notice, which offers a new dépôt, shows only when the Declaration state has nothing to say.

**Surfaces:** the Mes déclarations list (Statut cell), the details page header, the [[obsolète|interstitial]], the notice card, and the public page (Obsolète only). In the list's Statut cell a Valide deposited Declaration shows its deadline too, as "Périme le {deadline}" under its Status badge; the details header shows nothing while Valide.

**Avoid:** "Validité", "Expiration" — use "Obsolescence" for the axis. "Statut" — a different axis.

**See also:** [[obsolète|Obsolète]], [[bientôt-obsolète|Bientôt obsolète]], [[status]], [[declaration-state|Declaration state]].

### Bientôt obsolète

The [[obsolescence|Obsolescence]] value of a **deposited** Declaration (Déposée or Publiée) during the three months before its deadline. A **declarant-facing warning only**: the public page is unchanged, the conformity badge stays truthful, and citizens have no action to take.

For the declarant: the Statut badge keeps reading Déposée or Publiée; the list's Statut cell and the details header add a warning-icon line "Obsolète le {deadline}"; opening the Declaration shows the "bientôt obsolète" interstitial under the same rule as [[obsolète|Obsolète]], and the notice card offers a new dépôt before the deadline when no [[declaration-state|Declaration state]] notice applies.

**Avoid:** "Expirante", "Bientôt périmée". "Périme le" is reserved for the list's Valide line (see [[obsolescence|Obsolescence]]), never for Bientôt obsolète.

**See also:** [[obsolescence|Obsolescence]], [[obsolète|Obsolète]].

### Obsolète

The [[obsolescence|Obsolescence]] value of a **deposited** Declaration (Déposée or Publiée) whose deadline has passed. Only the status changes: its public view adds a red "Obsolète" notice, but its conformity badge, conformity rate and the rest of the deposited snapshot are untouched.

For the declarant: "Obsolète" **replaces** the Déposée or Publiée badge in the list and the details header (Status itself is unchanged); the Statut cell reads "depuis le {deadline}" under the badge, the header "Obsolète depuis le {deadline}".

**Interstitial.** Opening an Obsolète or Bientôt obsolète Declaration that is **unchanged since its last dépôt** shows a full-page interstitial in place of the Sections: what happened, what to do (new audit + update, or verify + deposit again as is), and "Mettre à jour ma déclaration", which reveals the details page for that visit. Nothing is persisted: the interstitial returns on the next visit until the Declaration is Modifiée (the declarant is already acting) or deposited again (the axis is Valide again). Depositing again without any change is a legitimate path and needs no confirmation checkbox or date modal.

**Avoid:** "Expirée", "Périmée" — the design system copy is "Obsolète".

**See also:** [[obsolescence|Obsolescence]], [[bientôt-obsolète|Bientôt obsolète]], [[status]], [[declaration-state|Declaration state]].

### Library ("Mes contacts" / "Mes schémas")

A user's personal pool of Contacts and Schemas, reusable across their Declarations. Ownership is **per-user**, not per-entity/organization (organization-level sharing is out of scope). Managed from two dedicated pages of the [[surfaces|Dashboard]], one per kind; there is no single "library page" any more.

A Declaration's contact/schema is sourced in one of these **modes**, chosen explicitly via a [[source mode]] radio in the section form:

- **Linked** — the Declaration references a Library parent (an object created/managed from the "Mes contacts" / "Mes schémas" pages). It holds its **own copy** of the parent's content, but the copy mirrors the parent: while linked, the data renders **read-only** in the Declaration form, and editing the parent (only possible from the Library area) **auto-propagates** to every linked copy. If propagation touches deposited Declarations, a warning modal lists them before saving (they move to Modifiée and need a new dépôt — the public snapshot never moves on its own).
- **Custom** — the declarant flips the custom switch and writes the object inline. It belongs to that Declaration alone: editable in place, no parent, no propagation in or out.
- **Skipped** _(schema only)_ — the declarant declares "no schema" deliberately. Contact has no Skipped mode; a Contact is always required for the dépôt.

The section-form dropdown offers **both**: Library parents _and_ custom objects from the user's other Declarations. Selecting a parent establishes a **link**; selecting another Declaration's custom object only **pre-fills** a new custom copy — later changes to the source flow nowhere.

Lifecycle rules:

- **Deleting** a Library parent never affects Declarations — their copies survive, detached (they become custom). Deposited content is immutable to Library operations.
- Removing a contact or schema **from a deposited Declaration itself** moves it to Modifiée with that section flagged À compléter; the public snapshot is unchanged.

**Avoid:** "shared documents" / entity-level sharing — the retired model where Contacts/Schemas were linked to an `entity`. "Bibliothèque" / "Schémas et Contacts" as a page name — the retired single page. "Pre-fill" for the linked mode — pre-fill is the copy-without-link gesture, linking is more than pre-fill.

**See also:** [[section]], [[status]], [[source mode]].

### Source mode

The declarant's explicit choice, per Contact/Schema [[section]], of where that section's content comes from — surfaced as a `RichRadioField` (the same control as `app_kind`). Options: **Linked** / **Custom** for both; **Skipped** for schema only (see [[library|Library]]).

The selected option is **derived from persisted state**, not stored as its own field: `parent` set → Linked; content present, no parent → Custom; (schema) `skipped` flag → Skipped; everything empty and no parent → **Undecided** (no option pre-selected). The radio is hidden entirely when the user's Library holds no item of that kind — the section collapses to a bare editable Custom form.

**Undecided blocks the dépôt.** [[à-compléter-à-vérifier|Completeness]] is no longer the only schema gate: choosing a Source mode is itself required. While Undecided, `validateDeclaration` emits one error targeting the radio ("select an option"), so the [[à-compléter-à-vérifier|error summary]] pushes the declarant to decide — including the deliberate Skipped choice for schema. Once content exists (Custom intent), the usual field-level validation takes over.

**Avoid:** "toggle"/"switch" — the retired two-state custom switch; this is an N-way radio. "skip" as a verb on contact — contact cannot be skipped.

**See also:** [[library|Library]], [[à-compléter-à-vérifier|À compléter / À vérifier]].

### Library section

The kind axis shared by the two Library-sourced [[section]]s — `contact` and `schema`. The symmetry Invariant is expressed structurally, not by convention: every shared flow is written once, kind-parametrically — the custom upsert as one merge rule in `server/api/utils/section-write.ts`, link/detach, parent CRUD + propagation and delete-detach in `server/api/routers/library/service.ts`, where two adapters carry the per-kind field mapping and `index.ts` binds the `contact`/`schema`/`library` routes onto them; client-side in the `library` branch of the `Section` runtime (`components/declaration/sections/Section.tsx`) + `useSourceMode`/`useLibraryLink`, with `applySavedDeclaration` folding every save result into page state. Client-side, every per-kind difference (wording, item rendering, form, tRPC bindings) lives in one kind descriptor, `components/library/kinds.tsx`, read by both dashboard Library pages, the Library modal, the edit confirmation and `useLibraryLink`. Schema's `skipped` is the single per-kind extension (`schema.skip` sits beside the shared upsert). A rule added for one kind belongs in the shared module — reintroducing twin per-kind implementations is a regression.

**Avoid:** "Library item" for this axis — that names a parent row in the Library, not the Section kind.

**See also:** [[library|Library]], [[source mode]], [[section]].

### Surfaces

A Declaration is reached through two distinct route trees, kept separate on purpose:

- **Dashboard** — `/dashboard/*` (authenticated). Four pages sit behind the téléservice header's navigation: **Mes déclarations** (`/dashboard/declarations`, the user's own Declarations, where creation starts), **Mes contacts** and **Mes schémas** (the [[library|Library]]), and **Toutes les déclarations de l'organisation** (`/dashboard/organisation`). The bare `/dashboard` is only the landing URL and forwards to Mes déclarations.
  - **Dashboard editor** — `/dashboard/declarations/[id]`. The editing surface: SideMenu, [[section]]s, status actions. Reached only from Mes déclarations.
  - **Organisation view** — the entity-wide list is read-only discovery: it never opens the editor, it only leads to the public view of each deposited Declaration.
- **Public view** — `/declarations/[id]/publish` (no auth). Read-only render of the deposited snapshot, online from the first dépôt. This is the page the digital service must link to for its Declaration to become Publiée; the address keeps its `publish` segment.

Both trees use the **plural** `declarations/` segment. Singular `declaration/` is not used as a route segment.

Once the RGAA 5 site shares the deployable, the root `/` is the RGAA home, not the téléservice. The téléservice gains one public **landing** at `/declarations` (what today's root shows); `/dashboard/*` and `/declarations/[id]/publish` keep their addresses.

## Glossary — RGAA 5 référentiel (public site)

Vocabulary of the RGAA 5 content hosted alongside the téléservice. Distinct from the Declaration vocabulary above: a Declaration _cites_ a Référentiel, it does not own Critères.

### Référentiel

One of the three normative documents of RGAA 5: **Web**, **Applications mobiles**, **Bureautique** (desktop software). A Référentiel is a projection of the single list of [[critere|Critères]]: it presents the **whole** list, each Critère either carrying its [[declinaison|Déclinaison]] for that Référentiel or marked as outside it, and shows only the [[test-rgaa|Tests]] written for that Référentiel.

**Avoid:** "version" (RGAA 5 vs 4.1.2 is a version, web/mobile/bureautique are Référentiels); "kind of application" (that is the Declaration's `app_kind`, a different concept).

### Critère

One entry of the single RGAA 5 list, identified by its number (`thématique.critère`, e.g. `1.1`) and carrying **one wording shared by every Référentiel**. A Critère is applicable to one, two or three [[referentiel|Référentiels]]; its identity and wording never vary by Référentiel.

What is **shared** by every Référentiel: number, wording, [[thematique|Thématique]]. A Critère has **no conformance level of its own**: the legal obligation does not rank criteria, and one Critère can cover WCAG success criteria of different levels; A / AA is a property of a WCAG reference. What is **per Référentiel**, alongside that Référentiel's Tests, is its [[annexe-rgaa|Annexe]]: normative references (WCAG success criteria, EN 301 549 clauses), technique codes, _cas particuliers_ and _notes techniques_ — all of it technology-specific prose.

**Avoid:** "web criterion" / "mobile criterion" as if there were three lists of Critères.

### Test (RGAA)

The verification unit of a Critère **for one Référentiel**. A Test belongs to exactly one (Critère, Référentiel) pair and its wording and methodology are specific to that Référentiel. Test numbers restart per Référentiel: "test 1.2.1" is ambiguous on its own, the full identity is (Référentiel, 1.2.1).

**Avoid:** confusing with the Declaration's _Audit_ — an audit applies Tests, it does not define them.

### Terme (glossaire)

One entry of the **single shared glossary**, identified by its slug. Every Terme declares the Référentiels it applies to (default: all three). A Test may only reference Termes applicable to its own Référentiel. When a notion genuinely differs by platform it is two Termes with two distinct names, never one Terme with hidden per-Référentiel variants.

**Avoid:** "web glossary" / "mobile glossary" — there is one glossary.

### Version (RGAA)

A site-wide revision number of the RGAA (5.0, 5.1, ...) covering the three Référentiels together; no Référentiel has a version of its own. The site renders the **current** Version only. Earlier Versions survive as frozen published data at a stable address plus revision notes; RGAA 4.1.2 additionally survives as a whole archived site.

**Avoid:** using "version" for web/mobile/bureautique (those are Référentiels).

### Données publiées (RGAA)

The generated, downloadable representation of one Version: one `criteres.json` holding every Critère with its per-Référentiel [[declinaison|Déclinaisons]], one glossary file with applicability per Terme, and the published schema. There is no per-Référentiel file: a Référentiel view is the whole model with one Déclinaison read. Generated from the sources, never hand-edited, governed by a published schema, frozen per Version. They live in two identical copies: committed in the repository next to the sources (regenerated on every merge, so tools keep the GitHub history and diff they have today) and served by the site at a versioned address, which is the canonical download. This is what audit tools consume; it is **not** the RGAA 4 file format.

**Avoid:** "the JSON" without saying which file; "API" (there is no server, only versioned files).

### Déclinaison (RGAA)

The per-Référentiel part of a Critère: its Tests and its [[annexe-rgaa|Annexe]] for one Référentiel. A Critère has one Déclinaison per Référentiel it applies to and none for the others; the absence of a Déclinaison is what "outside this Référentiel" means.

**Avoid:** "variant" or "version" of a Critère.

### Annexe (RGAA)

What backs a Critère in one Référentiel without being a Test: normative references (WCAG success criteria, EN 301 549 clauses), technique codes, _cas particuliers_, _notes techniques_. One Annexe per [[declinaison|Déclinaison]]; it is the second block of a Critère on the page, after its Tests. Named after the RGAA 4 source file `annexe.md`.

**Avoid:** "metadata" (the Annexe is normative content, not data about data).

### Thématique

The grouping of Critères, named by the first segment of a Critère number (`1` = Images, ...). Shared by all Référentiels.

## Code structure & naming

Layered, not feature-foldered. One predictable layer per concern:

- `components/ui/` — generic, domain-free UI (primitives + cross-cutting pieces like EmptyState, HelpingMessage).
- `components/declaration/` — declaration-specific UI only (e.g. the `sections/` tree: `Section.tsx` is the one Section runtime, `items/` holds one `defineSection` per Section); `sections/hooks/` holds the hooks the runtime composes (autosave, error reveal, deposit attempt, source mode).
- `domain/declaration/` — pure business logic on a Declaration: the Section registry, the deposit gate, status and state, source mode, the Section editing matrix (`sectionEditing`), and the deposited snapshot + markdown (`deposited/`). No React, no tRPC, no DOM; every module is unit-testable and mirrored in `src/tests/declaration/`.
- `lib/` — infrastructure glue (api/tRPC client, auth, server guards).
- `hooks/` — generic, cross-cutting hooks only.
- `forms/` — TanStack form definitions + Zod schemas (cross-cutting layer).
- `server/api/` — tRPC routers; `pages/` — Next.js routes; `emails/` — React Email templates.

**Naming convention:** the folder is the namespace; files drop the redundant prefix (`sections/Shell.tsx`, not `DeclarationSectionShell.tsx`). Keep a prefix only when a bare name would collide or be ambiguous across folders (e.g. greppable `auditSchema.ts` rather than a fourth `schema.ts`). There is no `utils/` folder: every file belongs to a named layer above, and a file that fits none is a signal to name a new layer, not to open a bucket.

## Invariants

- A Declaration's visible [[status|Status]] is a pure function of two facts on its row: whether a snapshot exists (`depositedContent`) and whether the link has been verified (`link_verified_at`). Modifiée is a [[declaration-state|Declaration state]] read from the `status` column, whose values (`deposited` / `undeposited`) say whether the row still matches its snapshot, never the Status. Don't introduce another source of truth.
- **Link verification never touches content, and content never touches link verification.** `link_verified_at` is written only by link verification: a dépôt, an edit or a revert leaves it alone.
- A Declaration has exactly one audit — the `audit` group on its row (structural since ADR-0004; v1's "at most one `audits` row" invariant is subsumed). The four Audit [[sub-section]]s are UI groupings over that single group.
- When `audit.isRealised === false`, fields belonging to the three non-Réalisation Sub-sections are not required and should not be surfaced for editing.
- `toVerify` is per-Section, not per-Sub-section.
- A **linked** contact/schema copy is written only by the Library propagation procedure — never directly by a Declaration save. Custom copies are written only by their own Declaration.
- **The dépôt always validates.** The dépôt runs full declaration validation regardless of lifecycle state — there is no fast path. Enforced server-side: the deposit mutation itself validates and builds the snapshot, so a client can never author `depositedContent`. (Supersedes the retired v1 invariant "a modified Declaration can always be deposited again": removing a Contact/Schema from a deposited Declaration can make it incomplete, so completeness is no longer guaranteed by per-section save gating. See [[declaration-state|Declaration state]].)
- **Obsolescence is derived, never stored.** It is a pure function of `deposited_at` and today's date, computed where it is read (dashboard and public page alike, from one module). It is a third axis: never a Status value, never a Declaration state value, and no row column records it.
- Contact and Schema are **symmetric** in flows and business logic: anything defined for one (Library behaviour, removal from a Declaration, À compléter flagging) applies identically to the other.
- **A Declaration is reached only through an approved access right of the caller**, and that rule has one implementation: `loadOwnedDeclaration` (`server/api/utils/declaration-access.ts`). tRPC procedures scoped to a Declaration take a top-level `declarationId` input and are built on `declarationProcedure`, which resolves the owned, populated Declaration into `ctx.declaration` before the body runs; pages go through `loadDeclarationForPage` / `guardDeclaration` (`lib/server-guards.ts`). A procedure body never re-checks access and never re-fetches the Declaration it was given.
- **Every write to a Declaration's content goes through `writeDeclaration`** (`server/api/utils/section-write.ts`). The `status` column is derived from the row as it is about to be written and lands in the same update; no caller recomputes or re-reads it afterwards. Section saves enter through `saveSection`, whose per-Section merge rules are the only place a save shapes its data. Every save returns the whole Declaration, and the client folds it with `applySavedDeclaration`.

- **A Critère number is stable across Référentiels, and every Référentiel shows the full list.** A Critère that does not apply to a Référentiel is displayed there with the "Non applicable" badge and a sentence ("Cette thématique n'est pas applicable au référentiel Mobile"), never dropped and never renumbered, even when a whole Thématique has nothing applicable. "1.3" names the same Critère in Web, Mobile and Bureautique, in every audit grid and in every consumer of the published data. "Non applicable" is the product wording retained from the mock-ups; it is distinct from the audit result status of the same name.

## Out of scope

- **"Block"** — conversational synonym for Section. Never used as a code identifier.
- **"Wizard step" / `MultiStep`** — the audit's previous step-by-step entry flow. Retired with ADR-0001; the `MultiStep` component may still exist for legacy reasons but is no longer referenced by the audit Section.
- **Aligning `app_kind` with the RGAA 5 Référentiels** — deferred until RGAA 5 goes live. Until then "Autre" is not "Bureautique" and a Declaration does not name the Référentiel its audit followed; do not add an interim free-text field for it.
- **Entity-level sharing of Contacts/Schemas** — retired in the v2 redesign in favour of the per-user [[library|Library]]. The `entity` link on `contacts`/`schemas` no longer carries sharing semantics.
