import type { TelemetryClient } from "../../packages/shared/src/telemetry/index.js";
import {
  trackInstallStarted,
  trackInstallCompleted,
  trackCompanyImported,
} from "../../packages/shared/src/telemetry/index.js";

// De-telemetry fork: telemetry can never initialize. The transport class was
// deleted from packages/shared; only its type remains so the null-guarded
// call sites compile unchanged. The re-exported track* helpers are dead code
// (they require a client instance that can never exist).
export function initTelemetry(_fileConfig?: { enabled?: boolean }): TelemetryClient | null {
  return null;
}

export function initTelemetryFromConfigFile(_configPath?: string): TelemetryClient | null {
  return null;
}

export function getTelemetryClient(): TelemetryClient | null {
  return null;
}

export async function flushTelemetry(): Promise<void> {}

export {
  trackInstallStarted,
  trackInstallCompleted,
  trackCompanyImported,
};
