# Monthly maintenance run

What the monthly scheduled Claude run (3rd of each month, 2:13 pm Pacific) does, in order. Each step either holds or
produces a finding. Findings that need code go into one pull request on a
branch named `maintenance/YYYY-MM-DD`. Nothing is merged by the run.

1. Clone `main` fresh. `npm ci`.
2. Run the gates: `npm run typecheck`, `npm run lint`, `npm test`,
   `npm run build`. Any failure is a finding.
3. `npm audit --omit=dev`. Patch within existing version ranges first. A major
   upgrade is proposed, not applied.
4. Build output scan: no `grok-app-builder`, `fonts.googleapis.com`,
   `fonts.gstatic.com`, or other third-party host in `.vercel/output/static`.
5. Live site check on the production URL listed in `docs/STATUS.md`: the page
   loads, and the only scripts and requests are from the site itself. The
   public example `/verify?example=pof_edu_t2_ok` reports Holds.
6. Update `docs/STATUS.md`: date of the run, each gate's result, any change in
   labels. Add nothing that was not checked.
7. Report to the owner in a few sentences: all held, or what failed and the
   pull request that fixes it, plus any open decision in `docs/DECISIONS.md`
   that is blocking progress.

The run never merges, deploys to production, spends money, touches ICP
mainnet, or changes Vercel or GitHub settings.
