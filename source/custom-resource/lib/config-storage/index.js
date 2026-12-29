// Copyright Amazon.com, Inc. or its affiliates. All Rights Reserved.
// SPDX-License-Identifier: Apache-2.0

const { DynamoDBDocument } = require("@aws-sdk/lib-dynamodb");
const { DynamoDB } = require("@aws-sdk/client-dynamodb");

const utils = require("solution-utils");

const { MAIN_REGION, DDB_TABLE, AWS_REGION } = process.env;
let options = utils.getOptions({
  region: MAIN_REGION,
});
options = utils.getOptions(options);
const dynamoDB = DynamoDBDocument.from(new DynamoDB(options));

/**
 * generate the testing-resources config file containing the resource information for the remote region, stored in the scenario bucket.
 */
const testingResourcesConfigFile = async (config) => {
  try {
    const deploymentDate = new Date().toISOString();

    // Write the testing-resources configs to DDB
    const ddbParams = {
      TableName: DDB_TABLE,
      Item: {
        testId: `region-${AWS_REGION}`,
        ecsCloudWatchLogGroup: config.ecsCloudWatchLogGroup,
        region: config.region,
        subnetA: config.subnetA,
        subnetB: config.subnetB,
        // Custom resource properties arrive as strings
        existingVpc: config.existingVpc === "true",
        taskSecurityGroup: config.taskSecurityGroup,
        taskCluster: config.taskCluster,
        ...(config.taskDefinition != null && { taskDefinition: config.taskDefinition }),
        ...(config.nativeTaskDefinitions != null && { nativeTaskDefinitions: config.nativeTaskDefinitions }),
        version: config.version,
        stackId: config.stackId,
        taskRoleArn: config.taskRoleArn,
        executionRoleArn: config.executionRoleArn,
        deploymentDate: deploymentDate,
      },
    };
    await dynamoDB.put(ddbParams);
    console.log("Testing infrastructure configuration stored successfully");
  } catch (err) {
    console.error(`There was an error creating the configuration: ${err}`);
    throw err;
  }
  return "success";
};

const delTestingResourcesConfigFile = async (config) => {
  try {
    const ddbParams = {
      TableName: DDB_TABLE,
      Item: {
        testId: `region-${AWS_REGION}`,
        ecsCloudWatchLogGroup: "",
        region: config.region,
        subnetA: "",
        subnetB: "",
        taskSecurityGroup: "",
        taskCluster: "",
        taskRoleArn: "",
        executionRoleArn: "",
      },
    };
    await dynamoDB.put(ddbParams);
    console.log(`Deleted DynamoDB region entry region-${AWS_REGION}`);
  } catch (err) {
    console.error(`There was an error deleting the configurations: ${err}`);
    throw err;
  }
  return "success";
};
module.exports = {
  delTestingResourcesConfigFile: delTestingResourcesConfigFile,
  testingResourcesConfigFile: testingResourcesConfigFile,
};
