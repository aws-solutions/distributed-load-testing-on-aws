// Copyright Amazon.com, Inc. or its affiliates. All Rights Reserved.
// SPDX-License-Identifier: Apache-2.0

// Mock AWS SDK
const mockDynamoDb = {
  put: jest.fn(),
};

jest.mock("@aws-sdk/lib-dynamodb", () => ({
  DynamoDBDocument: {
    from: jest.fn(() => ({
      put: mockDynamoDb.put,
    })),
  },
}));

process.env = {
  AWS_REGION: "us-west-2",
  DDB_TABLE: "testDDBTable",
  MAIN_REGION: "us-east-2",
  S3_BUCKET: "tests3bucket",
  SOLUTION_ID: "SO00XX",
  VERSION: "3.0.0",
};

const lambda = require("./index.js");

const testingResourcesConfig = {
  testId: `region-${process.env.AWS_REGION}`,
  ecsCloudWatchLogGroup: "testCloudWatchGroup",
  region: "us-west-2",
  subnetA: "subnet-testA",
  subnetB: "subnet-testB",
  taskSecurityGroup: "testFargateSG",
  taskDefinition: "testFargateTestDefinition",
  taskCluster: "testCluster",
  taskRoleArn: "arn:aws:iam::123456789012:role/test-task-role",
  executionRoleArn: "arn:aws:iam::123456789012:role/test-execution-role",
  stackId: "arn:aws:cloudformation:us-west-2:123456789012:stack/regional-stack/guid",
};

const deletedTestingResourcesConfig = {
  testId: `region-${process.env.AWS_REGION}`,
  ecsCloudWatchLogGroup: "",
  region: "us-west-2",
  subnetA: "",
  subnetB: "",
  taskSecurityGroup: "",
  taskCluster: "",
  taskRoleArn: "",
  executionRoleArn: "",
};

describe("#Write Configs::", () => {
  beforeEach(() => {
    mockDynamoDb.put.mockReset();
  });

  it('should return "success" for writing to S3 and DynamoDB', async () => {
    mockDynamoDb.put.mockResolvedValue({});

    const response = await lambda.testingResourcesConfigFile(testingResourcesConfig, () => {
      expect(this.options.customUserAgent).toBeDefined();
      expect(this.options.customUserAgent).toHaveValue("AwsSolution/SO00XX/3.0.0");
      expect(mockDynamoDb.put).toHaveBeenCalledWith({
        TableName: "testDDBTable",
        Item: expect.objectContaining(testingResourcesConfig),
      });
    });
    expect(response).toEqual("success");
  });

  it('should return "ERROR" on ConfigFile failure', async () => {
    mockDynamoDb.put.mockRejectedValue("ERROR");

    try {
      await lambda.testingResourcesConfigFile(testingResourcesConfig);
    } catch (error) {
      expect(error).toEqual("ERROR");
      expect(mockDynamoDb.put).toHaveBeenCalledWith({
        TableName: "testDDBTable",
        Item: expect.objectContaining(testingResourcesConfig),
      });
    }
  });

  it("should write stackId to DynamoDB when provided", async () => {
    mockDynamoDb.put.mockResolvedValue({});

    await lambda.testingResourcesConfigFile(testingResourcesConfig);
    expect(mockDynamoDb.put).toHaveBeenCalledWith(
      expect.objectContaining({
        Item: expect.objectContaining({
          stackId: "arn:aws:cloudformation:us-west-2:123456789012:stack/regional-stack/guid",
        }),
      })
    );
  });

  it.each([
    ["true", true],
    ["false", false],
    [undefined, false],
  ])("should write existingVpc as a boolean when the stack passes %s", async (existingVpc, expected) => {
    mockDynamoDb.put.mockResolvedValue({});

    await lambda.testingResourcesConfigFile({ ...testingResourcesConfig, existingVpc });
    expect(mockDynamoDb.put).toHaveBeenCalledWith(
      expect.objectContaining({ Item: expect.objectContaining({ existingVpc: expected }) })
    );
  });

  it("should write nativeTaskDefinitions when the hub provides them", async () => {
    mockDynamoDb.put.mockResolvedValue({});
    const nativeTaskDefinitions = {
      jmeter: "arn:aws:ecs:us-west-2:123456789012:task-definition/dlt-jmeter:1",
      k6: "arn:aws:ecs:us-west-2:123456789012:task-definition/dlt-k6:1",
      locust: "arn:aws:ecs:us-west-2:123456789012:task-definition/dlt-locust:1",
    };

    await lambda.testingResourcesConfigFile({ ...testingResourcesConfig, nativeTaskDefinitions });
    expect(mockDynamoDb.put).toHaveBeenCalledWith(
      expect.objectContaining({ Item: expect.objectContaining({ nativeTaskDefinitions }) })
    );
  });

  it("should omit nativeTaskDefinitions for a regional stack that has none", async () => {
    mockDynamoDb.put.mockResolvedValue({});

    await lambda.testingResourcesConfigFile(testingResourcesConfig);
    const item = mockDynamoDb.put.mock.calls[0][0].Item;
    expect(item).not.toHaveProperty("nativeTaskDefinitions");
  });
});

describe("#Delete Configs::", () => {
  beforeEach(() => {
    mockDynamoDb.put.mockReset();
  });

  it('should return "success" for deleting S3 object and DynamoDB item', async () => {
    mockDynamoDb.put.mockResolvedValue({});

    const response = await lambda.delTestingResourcesConfigFile(testingResourcesConfig);
    expect(response).toEqual("success");
    expect(mockDynamoDb.put).toHaveBeenCalledWith({
      TableName: "testDDBTable",
      Item: expect.objectContaining(deletedTestingResourcesConfig),
    });
  });

  it('should return "ERROR" on delete failure', async () => {
    mockDynamoDb.put.mockRejectedValue("ERROR");

    try {
      await lambda.delTestingResourcesConfigFile(testingResourcesConfig);
    } catch (error) {
      expect(error).toEqual("ERROR");
      expect(mockDynamoDb.put).toHaveBeenCalledWith({
        TableName: "testDDBTable",
        Item: expect.objectContaining(deletedTestingResourcesConfig),
      });
    }
  });
});
