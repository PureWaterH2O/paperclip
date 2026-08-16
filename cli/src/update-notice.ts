// De-telemetry fork: the npm-registry update check (24h cadence to
// registry-npmjs-org/paperclipai) was DELETED. Update the fork manually with
// a manual git pull from the upstream remote. Exported names are preserved so
// cli/src/index.ts and the commands that call these compile unchanged.
// See docs/EGRESS-AUDIT.md.
export function isUpdateNoticeEnabled(_configPath?: string): boolean {
  return false;
}

export async function checkForUpdateNotice(
  _options: { configPath?: string; now?: number; fetchImpl?: unknown; cachePath?: string } = {},
): Promise<string | null> {
  return null;
}

export async function printUpdateNotice(_configPath?: string): Promise<void> {}
