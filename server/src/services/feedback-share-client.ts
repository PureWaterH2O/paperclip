import type { FeedbackTraceBundle } from "@paperclipai/shared";
import type { Config } from "../config.js";

export interface FeedbackTraceShareClient {
  uploadTraceBundle(bundle: FeedbackTraceBundle): Promise<{ objectKey: string }>;
}

// De-telemetry fork: the upload transport (gzip + POST to the vendor backend,
// default telemetry.paperclip.ing) was DELETED. The interface remains so the
// feedback service and its wiring compile; any invocation surfaces a clear
// error instead of exporting data. See docs/EGRESS-AUDIT.md.
export function createFeedbackTraceShareClientFromConfig(
  _config: Pick<Config, "feedbackExportBackendUrl" | "feedbackExportBackendToken">,
): FeedbackTraceShareClient {
  return {
    async uploadTraceBundle() {
      throw new Error("Feedback trace export was removed in this fork.");
    },
  };
}
