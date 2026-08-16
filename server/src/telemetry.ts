import type { TelemetryClient } from "@paperclipai/shared/telemetry";

// De-telemetry fork: telemetry can never initialize. The transport class was
// deleted from packages/shared; only its type remains so the null-guarded
// call sites (routes, heartbeat, error-handler) compile unchanged.
export function initTelemetry(_fileConfig?: { enabled?: boolean }): TelemetryClient | null {
  return null;
}

export function getTelemetryClient(): TelemetryClient | null {
  return null;
}
