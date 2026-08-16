# Egress Audit — de-telemetry fork

Audited 2026-08-16 on `upstream/main` @ `add65ba4` (full history). Method: URL sweep
over all first-party `*.ts`/`*.tsx`/`*.json` (excluding tests/node_modules), network-primitive
sweep (`fetch(`, `http.request`, axios/got/undici/WebSocket), dependency scan for vendor
analytics SDKs (sentry/posthog/segment/amplitude/mixpanel/statsig/datadog — none present),
and Vite env-injection scan (no hits).

## EXCISE — vendor phone-home by default (removed in this fork)

| # | Path | Evidence | Default behavior |
|---|------|----------|------------------|
| 1 | Product telemetry transport (fetch, batching, retry) | `packages/shared/src/telemetry/client.ts` — `DEFAULT_ENDPOINTS`: `https://telemetry.paperclip.ing/ingest`, `https://rusqrrg391.execute-api.us-east-1.amazonaws.com/ingest` | ON by default; opt-out only via env/CI/file config |
| 2 | Server init of #1 | `server/src/telemetry.ts` (emitters in routes/issues, goals, agents, projects, routines, company-skills, heartbeat, error-handler — all null-guarded) | Flushes every 60s when enabled |
| 3 | CLI init of #1 | `cli/src/telemetry.ts` | Same client |
| 4 | Feedback-trace uploader | `server/src/services/feedback-share-client.ts:5` — `DEFAULT_FEEDBACK_EXPORT_BACKEND_URL = "https://telemetry.paperclip.ing"` | Uploads gzipped trace bundles to the vendor server when feedback-share fires, even unconfigured |
| 5 | CLI npm update check | `cli/src/update-notice.ts:17` — `https://registry.npmjs.org/paperclipai` | Daily check, ON by default |

Excision strategy: the network transport code is **deleted**, not flag-disabled. `TelemetryClient`
is a type-only interface with no implementation in the repo; `initTelemetry()` returns `null`
unconditionally; the feedback uploader and update check contain no fetch and no URL. Self-enforcing
tests (`packages/shared/src/telemetry/no-transport.test.ts`, `server/src/__tests__/feedback-share-client-excised.test.ts`,
`cli/src/update-notice-excised.test.ts`) scan module source and fail if network code reappears.
`scripts/verify-no-egress.sh` gates source + build output.

## KEEP — functional egress, fires only on explicit user action

| Path | Evidence | Trigger |
|------|----------|---------|
| LLM provider key checks | `cli/src/checks/llm-check.ts`, `cli/src/commands/onboard.ts` (`api.anthropic.com`, `api.openai.com`) | User runs onboarding/checks with their own keys |
| Skill/adapter installs | `cli/src/commands/install.ts` (`registry.npmjs.org`, `api.github.com`, `codeload.github.com`), `server/src/services/company-skills.ts` + `server/src/services/github-fetch.ts` (skills.sh keys → GitHub) | User installs a skill/adapter |
| Adapter latest-version lookup | `ui/src/pages/AdapterManager.tsx:169` (`registry.npmjs.org/<pkg>/latest`) | User opens the adapter reinstall dialog (browser-side; sends package name only) |
| MCP app connections | `packages/shared/src/app-definitions/*.json` (linear, notion, context7, github-copilot, sentry, zapier, vercel, slack, google) | User connects that app |
| Favicon URLs in app-gallery metadata | `packages/shared/src/app-definitions/*.json` (`google.com/s2/favicons`), `ui/src/lib/app-gallery-copy.ts` | UI renders the app gallery |
| Sandbox provider plugin | `packages/plugins/sandbox-providers/exe-dev` (`exe.dev/exec`) | User configures that provider |
| AWS Secrets Manager provider | `server/src/secrets/aws-secrets-manager-provider.ts` | User configures AWS secrets backend |
| Docs/ToS/feedback hyperlinks | `ui/src/components/SidebarAccountMenu.tsx`, `ui/src/pages/InstanceGeneralSettings.tsx`, `ui/src/pages/IssueDetail.tsx`, `server/src/services/company-export-readme.ts` (`paperclip.ing/...` anchors and README text) | User clicks a link; no programmatic fetch |
| S3 endpoint placeholder | `cli/src/prompts/storage.ts:105` | Prompt placeholder string only |

## KEEP — opt-in observability, operator-controlled destination

| Path | Evidence | Trigger |
|------|----------|---------|
| OpenTelemetry tracing | `server/src/instrumentation.ts` | Only when the operator sets `OTEL_EXPORTER_OTLP_ENDPOINT` AND manually installs the `@opentelemetry/*` packages; no vendor default endpoint exists. Do not set that env var. |

## Never use the hosted installer

`README.md` quickstart (`curl https://paperclip.ing/install.sh`) installs the upstream
npm-published CLI with telemetry intact. This fork runs from source only.

## Runtime verification

2026-08-16 — `scripts/watch-egress.sh` sampled all paperclip dev processes
(`pnpm dev:both`: server :3100 with embedded PostgreSQL, UI preview :3101)
every 5s for 150s while the HTTP API and UI were exercised continuously.
Result: 594 ESTABLISHED connection samples, 100% loopback
(127.0.0.1 ↔ 127.0.0.1; embedded Postgres on :54329 and local HTTP).
**Zero non-local connections observed.**

## Updating from upstream

Merges will conflict on the excised files (packages/shared/src/telemetry/client.ts,
server/src/services/feedback-share-client.ts, cli/src/update-notice.ts,
server/src/telemetry.ts, cli/src/telemetry.ts) — ALWAYS resolve by keeping OUR
version, then port only non-telemetry changes by hand.
1. `git fetch upstream && git merge upstream/master`
2. Re-run: `pnpm -r test && ./scripts/verify-no-egress.sh`
   (the no-transport tests fail the build if a merge reintroduces network code)
3. Re-run: `./scripts/watch-egress.sh 180` with the stack up
4. Re-grep for NEW hosts: repeat the sweep commands described at the top of this doc
