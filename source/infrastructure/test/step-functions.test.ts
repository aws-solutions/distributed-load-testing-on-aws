// Copyright 2021 Amazon.com, Inc. or its affiliates. All Rights Reserved.
// SPDX-License-Identifier: Apache-2.0

import { App, DefaultStackSynthesizer, Stack } from "aws-cdk-lib";
import { AttributeType, Table } from "aws-cdk-lib/aws-dynamodb";
import { Effect, PolicyDocument, PolicyStatement, Role, ServicePrincipal } from "aws-cdk-lib/aws-iam";
import { Code, Function, Runtime } from "aws-cdk-lib/aws-lambda";
import { Bucket } from "aws-cdk-lib/aws-s3";
import { Solution } from "../bin/solution";
import { TaskRunnerStepFunctionConstruct } from "../lib/back-end/step-functions";
import { createTemplateWithoutS3Key } from "./snapshot_helpers";

function synthStateMachine() {
  const app = new App({ context: { "aws:cdk:bundling-stacks": [] } });
  const stack = new Stack(app, "DLTStack", {
    synthesizer: new DefaultStackSynthesizer({
      generateBootstrapVersionRule: false,
    }),
  });

  const testRole = new Role(stack, "TestRole", {
    assumedBy: new ServicePrincipal("lambda.amazonaws.com"),
    inlinePolicies: {
      DenyPolicy: new PolicyDocument({
        statements: [
          new PolicyStatement({
            effect: Effect.DENY,
            actions: ["*"],
            resources: ["*"],
          }),
        ],
      }),
    },
  });

  const codeBucket = Bucket.fromBucketName(stack, "SourceCodeBucket", "testbucket");
  const testLambda = new Function(stack, "TestFunction", {
    code: Code.fromBucket(codeBucket, "custom-resource.zip"),
    handler: "index.handler",
    runtime: Runtime.NODEJS_24_X,
    role: testRole,
  });

  const testTable = new Table(stack, "TestTable", {
    partitionKey: { name: "testId", type: AttributeType.STRING },
  });

  const testStateMachine = new TaskRunnerStepFunctionConstruct(stack, "TaskRunnerStepFunction", {
    taskStatusChecker: testLambda,
    taskRunner: testLambda,
    resultsParser: testLambda,
    testCleanup: testLambda,
    stabilizationChecker: testLambda,
    startCommand: testLambda,
    regionalSync: testLambda,
    metricsEmitter: testLambda,
    statusUpdater: testLambda,
    scenariosTable: testTable,
    historyTable: testTable,
    suffix: "abc-def-xyz",
    solution: new Solution("SO0062", "distributed-load-testing-on-aws", "v0.0.0", "test"),
    uuid: "test-uuid-1234",
  });

  const template = createTemplateWithoutS3Key(stack);

  const resources = template.toJSON().Resources as Record<
    string,
    { Type: string; Properties: Record<string, unknown> }
  >;
  const stateMachine = Object.values(resources).find(
    (resource) => resource.Type === "AWS::StepFunctions::StateMachine"
  );
  expect(stateMachine).toBeDefined();

  const definitionString = stateMachine?.Properties.DefinitionString as {
    "Fn::Join": [string, unknown[]];
  };
  const definition = JSON.parse(
    definitionString["Fn::Join"][1]
      .map((part) => (typeof part === "string" ? part : "CLOUDFORMATION_TOKEN"))
      .join(definitionString["Fn::Join"][0])
  );
  return { template, definition, testStateMachine };
}

type Json = Record<string, unknown>;

// Resolves a JsonPath like "$.a.b" or "$$.Map.Item.Value.a" and throws on a
// missing field, the way Step Functions raises States.Runtime.
function resolvePath(path: string, input: Json, context: Json): unknown {
  const [root, segments] = path.startsWith("$$.") ? [context, path.slice(3)] : [input, path.slice(2)];
  return segments.split(".").reduce<unknown>((value, key) => {
    if (value === null || typeof value !== "object" || !Object.prototype.hasOwnProperty.call(value, key)) {
      throw new Error(`States.Runtime: JsonPath '${path}' could not be found in the input`);
    }
    return (value as Json)[key];
  }, root);
}

// Applies a Parameters/ItemSelector template ("key.$" entries are paths).
function applyTemplate(template: Json, input: Json, context: Json = {}): Json {
  return Object.fromEntries(
    Object.entries(template).map(([key, value]) =>
      key.endsWith(".$") ? [key.slice(0, -2), resolvePath(value as string, input, context)] : [key, value]
    )
  );
}

test("DLT API Test", () => {
  const { template, definition, testStateMachine } = synthStateMachine();
  expect(template).toMatchSnapshot();
  const states = definition.States;
  const regionalExecutionStates = states["Execution Map"].ItemProcessor.States;

  expect(states["TestStart"].Parameters.Payload).toMatchObject({
    data: { Type: "TestStart", "RunMode.$": "$.runMode" },
  });

  expect(regionalExecutionStates["Is test complete?"]).toMatchObject({
    Choices: [
      {
        And: [
          { Variable: "$.isComplete", BooleanEquals: true },
          { Variable: "$.maxDurationReached", BooleanEquals: true },
        ],
        Next: "Set Final Status: failed",
      },
      {
        Variable: "$.isComplete",
        BooleanEquals: true,
        Next: "Set Final Status: success",
      },
      {
        Variable: "$.timedOut",
        BooleanEquals: true,
        Next: "Prepare Phase 2 Failure Cleanup",
      },
    ],
    Default: "Wait - completion poll",
  });
  expect(regionalExecutionStates["Set Final Status: failed"].Next).toBe("Phase 2 Map End");
  expect(states["Execution Map"].Next).toBe("Check For Failures");
  expect(states["Check For Failures"]).toMatchObject({
    Parameters: {
      "hasFailures.$": "States.ArrayContains($.executionMapResults, 'failed')",
    },
    Next: "Execution failed?",
  });
  expect(states["Execution failed?"]).toMatchObject({
    Choices: [
      {
        Variable: "$.executionResult.hasFailures",
        BooleanEquals: true,
        Next: "Set Error Reason: execution failed",
      },
    ],
    Default: "Set Status: parsing results",
  });
  expect(states["Set Error Reason: execution failed"]).toMatchObject({
    Result: "Test execution failed",
    Next: "Set Status: parsing results",
  });
  expect(states["Set Status: parsing results"].Next).toBe("Parse Results");
  expect(states["Parse Results"]).toMatchObject({
    Next: "Set Status: cleaning up",
    Catch: [
      {
        ErrorEquals: ["States.ALL"],
        ResultPath: "$.error",
        Next: "Step Failed: Parse Results",
      },
    ],
    Parameters: {
      Payload: {
        "nativeRunMode.$": "$.nativeRunMode",
        "executionFailed.$": "$.executionResult.hasFailures",
      },
    },
  });
  expect(states["Step Failed: Parse Results"].Next).toBe("Set Error Reason: results parsing failed");
  expect(states["Set Error Reason: results parsing failed"].Next).toBe("Set Status: cleaning up");
  expect(states["Set Status: cleaning up"].Next).toBe("Test results succeeded?");
  expect(states["Test results succeeded?"].Choices).toContainEqual({
    Variable: "$.executionResult.hasFailures",
    BooleanEquals: true,
    Next: "Error Cleanup Map",
  });
  expect(states["Test results succeeded?"].Choices).toContainEqual({
    Variable: "$.error",
    IsPresent: true,
    Next: "Error Cleanup Map",
  });
  expect(states["Error Cleanup Map"]).toMatchObject({
    Next: "Final Outcome: failed",
    ItemProcessor: {
      StartAt: "Prepare Error Cleanup",
      States: {
        "Prepare Error Cleanup": {
          Parameters: {
            finalStatus: "failed",
            "errorReason.$": "$.errorReason",
          },
          Next: "Invoke Error Cleanup",
        },
      },
    },
  });
  expect(states["Final Outcome: failed"]).toMatchObject({
    Result: "failed",
    Next: "TestEnd",
  });

  // The Task Runner returns a FAILED region result (not a throw) for expected
  // setup failures; the Choice routes it straight to the map end so it flows into
  // Regional Sync carrying its errorMessage, while a successful result continues
  // to the stabilization loop. These states live inside the Stabilization Map's
  // item processor.
  const phase1States = states["Stabilization Map"].ItemProcessor.States;
  expect(phase1States["Task Runner"].Next).toBe("Task Runner failed?");
  // The condition is guarded with IsPresent because a successful TaskRunnerResult
  // carries no `status` field; without the guard the Choice would raise a
  // States.Runtime missing-path error on the happy path.
  expect(phase1States["Task Runner failed?"]).toMatchObject({
    Type: "Choice",
    Choices: [
      {
        And: [
          { Variable: "$.status", IsPresent: true },
          { Variable: "$.status", StringEquals: "FAILED" },
        ],
        Next: "Phase 1 Map End",
      },
    ],
    Default: "Check Stabilization",
  });

  // Load-bearing resilience invariant: $.errorReason is initialized before any
  // failure path can be reached, so the terminal write ("Set Final Status and
  // Endtime") that reads $.errorReason can never fail on a missing JsonPath.
  // Removing/renaming this state would turn a surfacing gap into a pipeline
  // failure, so assert it explicitly rather than relying only on the snapshot.
  expect(states["Init Error Reason"]).toMatchObject({
    Type: "Pass",
    Result: "",
    ResultPath: "$.errorReason",
    Next: "Regional Sync",
  });

  // Regional Sync failure surfaces a specific reason on two distinct paths:
  //  - allReady=false (Choice "otherwise") → propagate the Lambda's composed
  //    per-region reason from $.syncResult.Payload.errorReason.
  //  - Lambda threw (Catch) → fall back to a generic constant (no syncResult).
  expect(states["All regions ready?"].Default).toBe("Set Error Reason: stabilization failed");
  expect(states["Set Error Reason: stabilization failed"]).toMatchObject({
    Type: "Pass",
    InputPath: "$.syncResult.Payload.errorReason",
    ResultPath: "$.errorReason",
    Next: "Cancel All Regions",
  });
  expect(states["Set Error Reason: stabilization failed"].Result).toBeUndefined();
  expect(states["Regional Sync"].Catch).toContainEqual({
    ErrorEquals: ["States.ALL"],
    ResultPath: "$.error",
    Next: "Step Failed: Regional Sync",
  });
  expect(states["Step Failed: Regional Sync"].Next).toBe("Set Error Reason: regional sync error");
  expect(states["Set Error Reason: regional sync error"]).toMatchObject({
    Type: "Pass",
    Result: "Regional sync failed — at least one region did not stabilize",
    ResultPath: "$.errorReason",
    Next: "Cancel All Regions",
  });

  expect(testStateMachine.taskRunnerStepFunctions).toBeDefined();
});

test("Check Completion retries a failed or hung check before marking the run failed", () => {
  const { template, definition } = synthStateMachine();
  const states = definition.States["Execution Map"].ItemProcessor.States;

  expect(states["Check Completion"].Retry).toContainEqual({
    ErrorEquals: ["Sandbox.Timedout", "Lambda.Unknown", "States.TaskFailed"],
    IntervalSeconds: 5,
    MaxAttempts: 5,
    BackoffRate: 2,
    JitterStrategy: "FULL",
  });
  // State input plus the retry count.
  expect(states["Check Completion"]).toMatchObject({
    InputPath: "$",
    OutputPath: "$.Payload",
    Parameters: {
      "Payload.$":
        "States.JsonMerge($, States.StringToJson(States.Format('\\{\"retryCount\":{}\\}', $$.State.RetryCount)), false)",
    },
  });
  expect(states["Check Completion"].Catch).toEqual([
    { ErrorEquals: ["States.ALL"], ResultPath: "$.error", Next: "Mark Test Failed: completion monitoring" },
  ]);

  // Writes "failed" only while running, and continues if the write fails.
  const markFailed = states["Mark Test Failed: completion monitoring"];
  expect(markFailed).toMatchObject({
    Type: "Task",
    Resource: expect.stringContaining(":states:::dynamodb:updateItem"),
    ResultPath: null,
    Next: "CompletionCheckFailed",
    Parameters: {
      Key: { testId: { "S.$": "$.testId" } },
      UpdateExpression: "SET #s = :failed, #e = :e",
      ConditionExpression: "attribute_exists(testId) AND #s = :running",
      ExpressionAttributeNames: { "#s": "status", "#e": "errorReason" },
      ExpressionAttributeValues: {
        ":failed": { S: "failed" },
        ":running": { S: "running" },
        ":e": { S: "Failed to check task status." },
      },
    },
    Catch: [{ ErrorEquals: ["States.ALL"], ResultPath: null, Next: "CompletionCheckFailed" }],
  });
  // A failed condition is never retried; other write errors are, and States.ALL comes last.
  expect(markFailed.Retry).toEqual([
    { ErrorEquals: ["DynamoDB.ConditionalCheckFailedException"], MaxAttempts: 0 },
    { ErrorEquals: ["States.ALL"], IntervalSeconds: 1, MaxAttempts: 3, BackoffRate: 2, JitterStrategy: "FULL" },
  ]);
  // Sends the metric, then cleans up even if sending fails.
  const metric = states["CompletionCheckFailed"];
  expect(metric).toMatchObject({
    Type: "Task",
    ResultPath: null,
    Next: "Prepare Completion Monitor Failure",
    Parameters: {
      Payload: {
        metricSchemaVersion: 1,
        data: {
          Type: "CompletionCheckFailed",
          "TestId.$": "$.testId",
          "TestRunId.$": "$.testRunId",
          "Region.$": "$.testTaskConfig.region",
          "Error.$": "$.error.Error",
        },
      },
    },
    Catch: [{ ErrorEquals: ["States.ALL"], ResultPath: null, Next: "Prepare Completion Monitor Failure" }],
  });
  // The catch input has every path the metric reads.
  const catchInput: Json = {
    testId: "t-1",
    testRunId: "r-1",
    testTaskConfig: { region: "us-east-1" },
    error: { Error: "Sandbox.Timedout", Cause: "timed out" },
  };
  expect(applyTemplate(metric.Parameters.Payload.data, catchInput)).toEqual({
    Type: "CompletionCheckFailed",
    TestId: "t-1",
    TestRunId: "r-1",
    Region: "us-east-1",
    Error: "Sandbox.Timedout",
  });
  expect(states["Prepare Completion Monitor Failure"].Next).toBe("Phase 2 Error Cleanup");

  const statements = Object.values(template.toJSON().Resources as Record<string, { Type: string; Properties: Json }>)
    .filter((resource) => resource.Type === "AWS::IAM::Policy")
    .flatMap((policy) => (policy.Properties.PolicyDocument as { Statement: Json[] }).Statement);
  expect(statements).toContainEqual(
    expect.objectContaining({ Action: "dynamodb:UpdateItem", Effect: "Allow", Resource: expect.anything() })
  );
});

test("each orchestration step's catch reports OrchestrationStepFailed before its failure path", () => {
  const { definition } = synthStateMachine();
  const states = definition.States;
  const phase1 = states["Stabilization Map"].ItemProcessor.States;
  const phase2 = states["Execution Map"].ItemProcessor.States;

  const cases = [
    { states: phase1, state: "Check Running Tests", next: "Prepare Phase 1 Failure Cleanup", regional: true },
    { states: phase1, state: "Task Runner", next: "Prepare Phase 1 Failure Cleanup", regional: true },
    { states: phase1, state: "Check Stabilization", next: "Prepare Phase 1 Failure Cleanup", regional: true },
    { states, state: "Regional Sync", next: "Set Error Reason: regional sync error", regional: false },
    { states: phase2, state: "Send START Command", next: "Prepare Start Command Failure", regional: true },
    { states, state: "Parse Results", next: "Set Error Reason: results parsing failed", regional: false },
  ];

  for (const { states: scope, state, next, regional } of cases) {
    const metricName = `Step Failed: ${state}`;
    expect(scope[state].Catch).toEqual([{ ErrorEquals: ["States.ALL"], ResultPath: "$.error", Next: metricName }]);

    const metric = scope[metricName];
    expect(metric).toMatchObject({
      Type: "Task",
      ResultPath: null,
      Next: next,
      Catch: [{ ErrorEquals: ["States.ALL"], ResultPath: null, Next: next }],
    });

    // A missing path raises States.Runtime, which no catch handles.
    const catchInput: Json = {
      testId: "t-1",
      testRunId: "r-1",
      testTaskConfig: { region: "eu-west-1" },
      error: { Error: "Sandbox.Timedout", Cause: "timed out" },
    };
    expect(applyTemplate(metric.Parameters.Payload.data, catchInput)).toEqual({
      Type: "OrchestrationStepFailed",
      TestId: "t-1",
      TestRunId: "r-1",
      ...(regional && { Region: "eu-west-1" }),
      State: state,
      Error: "Sandbox.Timedout",
    });
  }
});

test("Check Stabilization retries AccessDeniedException and passes the retry count", () => {
  const { definition } = synthStateMachine();
  const checkStabilization = definition.States["Stabilization Map"].ItemProcessor.States["Check Stabilization"];

  expect(checkStabilization.Retry).toContainEqual({
    ErrorEquals: ["AccessDeniedException"],
    IntervalSeconds: 5,
    MaxAttempts: 3,
    BackoffRate: 2,
  });
  expect(checkStabilization.Catch).toEqual([
    { ErrorEquals: ["States.ALL"], ResultPath: "$.error", Next: "Step Failed: Check Stabilization" },
  ]);
  // State input plus the retry count, so the checker can report a recovered poll.
  expect(checkStabilization).toMatchObject({
    InputPath: "$",
    OutputPath: "$.Payload",
    Parameters: {
      "Payload.$":
        "States.JsonMerge($, States.StringToJson(States.Format('\\{\"retryCount\":{}\\}', $$.State.RetryCount)), false)",
    },
  });
});
