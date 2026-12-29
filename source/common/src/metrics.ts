// Copyright Amazon.com, Inc. or its affiliates. All Rights Reserved.
// SPDX-License-Identifier: Apache-2.0

/** CloudWatch namespace shared across all DLT packages. */
export const METRICS_NAMESPACE = "distributed-load-testing";

/**
 * Schema version for the operational metric envelope.
 *
 * Sent as the top-level `MetricSchemaVersion` field in every metric
 * payload. This should be incremented when a breaking change is made to the schema
 * or there is a desire to standardize with new fields.
 */
export const OPERATIONAL_METRIC_EVENT_VERSION = 1;

/**
 * Canonical names for operational metric events sent to the solutions
 * metrics endpoint. Every Lambda that calls {@link sendOperationalMetric}
 * must use a value from this enum as the `Type` field in the Data payload.
 *
 * @see docs/metrics-reference.md for the full catalog of events and their data fields.
 */
export enum OperationalMetricEvent {
  /** Step Function HTTP Task: before provisioning begins */
  TestStart = "TestStart",
  /** Step Function HTTP Task: after cleanup finishes */
  TestEnd = "TestEnd",
  /** Task Runner: ECS service created successfully */
  ServiceCreated = "ServiceCreated",
  /** Task Runner: ECS service creation error */
  ServiceCreateFailed = "ServiceCreateFailed",
  /** Stabilization Checker: all tasks healthy */
  ServiceReady = "ServiceReady",
  /** Stabilization Checker: circuit breaker or timeout */
  ServiceStabilizeFailed = "ServiceStabilizeFailed",
  /** Regional Sync: all regions validated */
  RegionsReady = "RegionsReady",
  /** Start Command Lambda: S3 start marker written for a region */
  StartCommandSent = "StartCommandSent",
  /** Task Status Checker: all tasks wrote S3 completion markers */
  RegionComplete = "RegionComplete",
  /** Task Status Checker: execution or framework-warning deadline expired */
  CompletionTimeout = "CompletionTimeout",
  /** Task Status Checker: test no longer running (threshold breached) */
  CompletionThresholdBreached = "CompletionThresholdBreached",
  /** Step Function: the completion check still failed after all of its retries */
  CompletionCheckFailed = "CompletionCheckFailed",
  /** Task Status Checker: a completion check succeeded after one or more retries */
  CompletionCheckRecovered = "CompletionCheckRecovered",
  /** Stabilization Checker: a stabilization check succeeded after one or more retries */
  StabilizationCheckRecovered = "StabilizationCheckRecovered",
  /** Step Function: a state's Lambda failed or timed out, and its catch ended the Region or the run */
  OrchestrationStepFailed = "OrchestrationStepFailed",
  /** SFN Failure Handler: the whole execution failed or timed out */
  ExecutionFailed = "ExecutionFailed",
  /** Task Failure Handler: individual ECS task died (per-task event) */
  TaskFailure = "TaskFailure",
  /** Task Failure Handler: too many tasks died, threshold breached */
  TaskThresholdBreached = "TaskThresholdBreached",
  /** Task Canceler: user cancelled via API */
  TestCancel = "TestCancel",
  /** Test Cleanup: ECS resources cleaned up successfully */
  CleanupComplete = "CleanupComplete",
  /** Test Cleanup: ECS cleanup error */
  CleanupFailed = "CleanupFailed",
}

// ─── Per-event metric data types ────────────────────────────────────────────

/** Fields shared by every operational metric event. */
interface BaseMetricData {
  readonly Type: OperationalMetricEvent;
  readonly TestId: string;
}

/** Fields shared by events scoped to a specific test run in a region. */
interface RegionalMetricData extends BaseMetricData {
  readonly TestRunId: string;
  readonly Region: string;
}

/** Step Function: before provisioning begins. */
export interface TestStartMetric extends BaseMetricData {
  readonly Type: OperationalMetricEvent.TestStart;
  readonly RunMode: "native" | "standard";
  readonly TestType: string;
  readonly FileType: string;
  readonly TestDuration: number;
  readonly RegionCount: number;
}

/** Step Function: after cleanup finishes. */
export interface TestEndMetric extends BaseMetricData {
  readonly Type: OperationalMetricEvent.TestEnd;
  readonly TestType: string;
  readonly FinalStatus: string;
}

/** Task Runner: ECS service created successfully. */
export interface ServiceCreatedMetric extends RegionalMetricData {
  readonly Type: OperationalMetricEvent.ServiceCreated;
  readonly ServiceName: string;
  readonly DesiredCount: number;
}

/** Task Runner: ECS service creation error. */
export interface ServiceCreateFailedMetric extends RegionalMetricData {
  readonly Type: OperationalMetricEvent.ServiceCreateFailed;
  readonly Error: string;
}

/** Stabilization Checker: all tasks healthy. */
export interface ServiceReadyMetric extends RegionalMetricData {
  readonly Type: OperationalMetricEvent.ServiceReady;
  readonly TaskCount: number;
  readonly DesiredCount: number;
  readonly StabilizationDuration: number;
}

/** Stabilization Checker: circuit breaker or timeout. */
export interface ServiceStabilizeFailedMetric extends RegionalMetricData {
  readonly Type: OperationalMetricEvent.ServiceStabilizeFailed;
  readonly Error: string;
}

/** Regional Sync: all regions validated. */
export interface RegionsReadyMetric extends BaseMetricData {
  readonly Type: OperationalMetricEvent.RegionsReady;
  readonly TestRunId: string;
  readonly AllReady: boolean;
  readonly SyncDelay: number;
  readonly RegionCount: number;
}

/** Start Command: S3 start marker written for a region. */
export interface StartCommandSentMetric extends RegionalMetricData {
  readonly Type: OperationalMetricEvent.StartCommandSent;
}

/** Task Status Checker: all tasks wrote S3 completion markers. */
export interface RegionCompleteMetric extends RegionalMetricData {
  readonly Type: OperationalMetricEvent.RegionComplete;
  readonly CompletedTaskCount: number;
  readonly DesiredCount: number;
}

/** Task Status Checker: execution or framework-warning deadline expired. */
export interface CompletionTimeoutMetric extends RegionalMetricData {
  readonly Type: OperationalMetricEvent.CompletionTimeout;
  readonly ElapsedSeconds: number;
  readonly Deadline: number;
  readonly CompletedTaskCount: number;
  readonly DesiredCount: number;
  readonly TimeoutCause: "execution_deadline" | "framework_warning_grace";
  readonly WarningTaskCount: number;
  readonly HealthyThreshold: number;
  readonly WarningGraceStarted: boolean;
}

/** Task Status Checker: test no longer running (threshold breached). */
export interface CompletionThresholdBreachedMetric extends RegionalMetricData {
  readonly Type: OperationalMetricEvent.CompletionThresholdBreached;
  readonly CompletedTaskCount: number;
  readonly DesiredCount: number;
  /** The status read, such as `failed` or `cancelling`. */
  readonly Status: string;
}

/** Step Function: the completion check still failed after all of its retries. */
export interface CompletionCheckFailedMetric extends RegionalMetricData {
  readonly Type: OperationalMetricEvent.CompletionCheckFailed;
  /** Error name of the last attempt, such as `Sandbox.Timedout`. */
  readonly Error: string;
}

/** Task Status Checker: a completion check succeeded after one or more retries. */
export interface CompletionCheckRecoveredMetric extends RegionalMetricData {
  readonly Type: OperationalMetricEvent.CompletionCheckRecovered;
  /** Retries before this attempt succeeded. */
  readonly RetryCount: number;
}

/** Stabilization Checker: a stabilization check succeeded after one or more retries. */
export interface StabilizationCheckRecoveredMetric extends RegionalMetricData {
  readonly Type: OperationalMetricEvent.StabilizationCheckRecovered;
  /** Retries before this attempt succeeded. */
  readonly RetryCount: number;
}

/** Step Function: a state's Lambda failed or timed out. `Region` is left out for whole-run states. */
export interface OrchestrationStepFailedMetric extends BaseMetricData {
  readonly Type: OperationalMetricEvent.OrchestrationStepFailed;
  readonly TestRunId: string;
  readonly Region?: string;
  /** The state that failed, such as `Send START Command`. */
  readonly State: string;
  /** Error name, such as `Sandbox.Timedout`. */
  readonly Error: string;
}

/** SFN Failure Handler: the whole execution failed or timed out. */
export interface ExecutionFailedMetric extends BaseMetricData {
  readonly Type: OperationalMetricEvent.ExecutionFailed;
  readonly TestRunId: string;
  readonly Status: "FAILED" | "TIMED_OUT";
  /** Error name, such as `States.Runtime`, or "" when there is none. */
  readonly Error: string;
  readonly RegionCount: number;
}

/** Task Failure Handler: individual ECS task died. */
export interface TaskFailureMetric extends RegionalMetricData {
  readonly Type: OperationalMetricEvent.TaskFailure;
  readonly StopCode: string;
  readonly StopCategory: string;
  /** ECS stop reason (free text), sanitized and shaped by `sanitizeStopReason`. */
  readonly StopReason: string;
  /** Primary container exit code; `null` when no container ran. */
  readonly ExitCode: number | null;
  readonly FailureCount: number;
  readonly DesiredCount: number;
}

/** Task Failure Handler: too many tasks died, threshold breached. */
export interface TaskThresholdBreachedMetric extends RegionalMetricData {
  readonly Type: OperationalMetricEvent.TaskThresholdBreached;
  readonly FailureCount: number;
  readonly DesiredCount: number;
  readonly HealthyThreshold: number;
}

/** Task Canceler: user cancelled via API. */
export interface TestCancelMetric extends BaseMetricData {
  readonly Type: OperationalMetricEvent.TestCancel;
  readonly TestRunId?: string;
  readonly RegionCount?: number;
}

/** Test Cleanup: ECS resources cleaned up successfully. */
export interface CleanupCompleteMetric extends RegionalMetricData {
  readonly Type: OperationalMetricEvent.CleanupComplete;
  readonly FinalStatus: string;
}

/** Test Cleanup: ECS cleanup error. The fields are sanitized with `sanitizeStopReason()`. */
export interface CleanupFailedMetric extends RegionalMetricData {
  readonly Type: OperationalMetricEvent.CleanupFailed;
  /** The error's name, sanitized for egress. */
  readonly ErrorName?: string;
  /** The error's message, sanitized for egress. Sent only in the `aws` partition. */
  readonly Error?: string;
}

/** Discriminated union of all operational metric event payloads. */
export type OperationalMetricData =
  | TestStartMetric
  | TestEndMetric
  | ServiceCreatedMetric
  | ServiceCreateFailedMetric
  | ServiceReadyMetric
  | ServiceStabilizeFailedMetric
  | RegionsReadyMetric
  | StartCommandSentMetric
  | RegionCompleteMetric
  | CompletionTimeoutMetric
  | CompletionThresholdBreachedMetric
  | CompletionCheckFailedMetric
  | CompletionCheckRecoveredMetric
  | StabilizationCheckRecoveredMetric
  | OrchestrationStepFailedMetric
  | ExecutionFailedMetric
  | TaskFailureMetric
  | TaskThresholdBreachedMetric
  | TestCancelMetric
  | CleanupCompleteMetric
  | CleanupFailedMetric;

/**
 * Metric data payload sent to the solutions metrics endpoint.
 */
interface MetricPayload {
  Solution: string;
  UUID: string;
  TimeStamp: string;
  Version: string; // Solution Version (e.g. v0.0.0)
  MetricSchemaVersion: number;
  AccountId: string;
  Data: OperationalMetricData;
}

/**
 * Envelope containing the metric endpoint configuration.
 *
 * All fields must be provided explicitly by the caller — this avoids
 * hidden env var dependencies inside the metric function.
 */
export interface OperationalMetricEnvelope {
  readonly solutionId: string;
  readonly uuid: string;
  readonly version: string;
  readonly metricUrl: string;
  readonly accountId: string;
  readonly metricSchemaVersion: number;
}

/**
 * Sends an operational metric to the solutions metrics endpoint using
 * explicit envelope parameters.
 *
 * Fire-and-forget: errors are logged but never thrown.
 *
 * @param envelope - Metric endpoint configuration (solution ID, UUID, version, URL)
 * @param metricData - Typed metric event payload
 * @returns The HTTP status code on success, or `undefined` on failure
 */
export async function sendOperationalMetric(
  envelope: OperationalMetricEnvelope,
  metricData: OperationalMetricData
): Promise<number | undefined> {
  try {
    const payload: MetricPayload = {
      Solution: envelope.solutionId,
      UUID: envelope.uuid,
      TimeStamp: new Date().toISOString().replace("T", " ").replace("Z", ""),
      Version: envelope.version,
      MetricSchemaVersion: envelope.metricSchemaVersion,
      AccountId: envelope.accountId,
      Data: metricData,
    };

    const response = await fetch(envelope.metricUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(5_000),
    });

    return response.status;
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error(`Error sending operational metric: ${message}`);
    return undefined;
  }
}
