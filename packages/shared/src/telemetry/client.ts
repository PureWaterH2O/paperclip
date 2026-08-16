// De-telemetry fork: the network transport (batching, retry/backoff, fetch to
// vendor endpoints) was DELETED, not disabled. This module keeps only the type
// surface that emitter helpers compile against. No implementation of this
// interface exists in the repository, and initTelemetry() returns null
// unconditionally, so no telemetry object is ever constructed at runtime.
// See docs/EGRESS-AUDIT.md. Upstream reference for what was removed:
// paperclipai/paperclip packages/shared/src/telemetry/client.ts.
import type {
  TelemetryDimensions,
  TelemetryEventDimensions,
  TelemetryEventName,
} from "./types.js";

type TrackArgs<K extends TelemetryEventName> =
  keyof TelemetryEventDimensions<K> extends never
    ? [dimensions?: TelemetryEventDimensions<K>]
    : [dimensions: TelemetryEventDimensions<K>];

export interface TelemetryClient {
  track<K extends TelemetryEventName>(eventName: K, ...args: TrackArgs<K>): void;
  trackDynamic(eventName: string, dimensions?: TelemetryDimensions): void;
  flush(): Promise<void>;
  startPeriodicFlush(intervalMs?: number): void;
  stop(): void;
  hashPrivateRef(value: string): string;
}
