# Answer 12: Release and rollout

**Question.** How is Time entries released? Is this right: it is built and tested in GitHub Actions, run as a Docker image with Docker Compose and SQL Server 2022, the sign-in settings come from the environment, a preview uses a stand-in sign-in provider, and staging uses Microsoft Entra ID, with a single first release to all users and no phased rollout?

**Answer.** Yes. GitHub Actions builds and tests; Docker Compose runs the application and SQL Server 2022; a preview uses the stand-in provider, staging uses Entra ID; one release to all users, no phased rollout.

**Answered by.** the autopilot policy (no person read it)

## Facts

- release.pipeline: GitHub Actions
- release.runtime: Docker Compose with SQL Server 2022
- release.rollout: single release, no phasing
