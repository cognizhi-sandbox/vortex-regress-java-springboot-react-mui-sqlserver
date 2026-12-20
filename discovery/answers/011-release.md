# Answer 11: Release and rollout

**Question.** How should the product be released? We assume one release of both features to a staging environment first, then production, with sign-in against the real provider in staging and a stand-in provider in previews, and no data to migrate because the product is new.

**Answer.** Release both features together, in order: Record a time entry then Review entries. Previews use the stand-in sign-in provider, staging uses Microsoft Entra ID, then production. No existing data to migrate.

**Answered by.** the autopilot policy (no person read it)

## Facts

- release.order: Record a time entry, then Review entries
- release.environments: preview, staging, production
- release.migration: none
