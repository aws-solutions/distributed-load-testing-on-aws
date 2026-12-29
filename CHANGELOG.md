# Change Log

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [4.3.10] - 2026-12-28

### Added

- **Existing VPCs**: Added the `AssignPublicIp` stack parameter, which turns off public IP addresses for load test tasks in Regions deployed into an existing VPC.

### Changed

- **Schedules**: A day-of-week field with a standalone `L`, such as `L` or `0,L`, is now rejected. Use `6` for Saturday.
- The existing VPC guidance no longer lists AWS IoT Core as a required VPC endpoint.

### Fixed

- **Stabilization checks**: Retried an intermittent ECS `AccessDeniedException` instead of failing the Region.
- **Test cleanup**: Retried ECS calls that fail with an intermittent `AccessDeniedException`, so a cleanup no longer leaves tasks running or blocks a rerun of the test.
- **Schedules**: The Next Runs preview no longer skips a run on the day daylight saving time starts.
- Removed the account ID and resource ARNs from the error that the Test Cleanup failure metric reports.

### Security

- Updated the load-tester base images to Amazon Linux 2023.12.20261219, which includes `libXtst` 1.2.5-1.amzn2023.0.3 and `expat` 2.11.0-1.amzn2023.0.2, to address known vulnerabilities in those packages.
- Updated `docutils` to 0.23.2 in the load-tester image to address known vulnerabilities.
- Updated `axios` to 1.23.0, `cron-parser` to 5.11.0, `glob` to 15.0.17, and `parse5` to 8.1.1 to address known vulnerabilities.

## [4.3.9] - 2026-12-17

### Security

- Updated `aws-cdk-lib` to 2.279.0, which bundles `minimatch` 11.0.12, to address a known vulnerability in `minimatch`.
- Updated the load-tester base images to Amazon Linux 2023.12.20261215, which includes `nodejs24` 24.24.0-1.amzn2023.0.1, `libX11` 1.8.10-2.amzn2023.0.4, `alsa-lib` 1.2.7.2-1.amzn2023.0.6, and `shadow-utils` 4.9-12.amzn2023.0.5, to address known vulnerabilities in those packages.
- Updated `semver` to 6.3.2 and 7.8.6, AWS Solutions Constructs to 2.107.1, and the `aws-cdk` CLI to 2.1151.0, which bundles `semver` 7.8.6, to address a known vulnerability in `semver`.
- Updated `vite` to 7.3.8 to address a known vulnerability.

## [4.3.8] - 2026-12-08

### Changed

- Updated the web console base image to a newer NGINX Alpine release.

### Fixed

- **Completion checks**: Retried a failed or timed-out completion check instead of failing the test run.

### Security

- Updated npm dependencies to address known vulnerabilities in `cross-spawn`, `fast-xml-parser`, `glob`, `minimatch`, `react-router`, and `ws`.
- Updated the load-tester base images to a newer Amazon Linux 2023 release.
- Patched `libxml2`, `expat`, `openssl`, and `busybox` in the web console image.

## [4.3.7] - 2026-11-23

### Security

- Updated the load-tester base images to a newer Amazon Linux 2023 release that includes a patched Amazon Corretto 21.
- Patched `openssl` in the web console image.

## [4.3.6] - 2026-11-13

### Security

- Updated npm dependencies to address known vulnerabilities in `glob` and `minimatch`.
- Updated the load-tester base images to a newer Amazon Linux 2023 release.
- Patched `libxslt` in the web console image.

## [4.3.5] - 2026-11-04

### Security

- Updated npm dependencies to address known vulnerabilities in `follow-redirects`.
- Updated the load-tester base images to a newer Amazon Linux 2023 release.

## [4.3.4] - 2026-10-28

### Changed

- Updated the web console base image to a newer NGINX Alpine release.

### Security

- Updated npm dependencies to address known vulnerabilities in `fast-uri`, `undici`, and `zod`.
- Updated the load-tester base images to a newer Amazon Linux 2023 release.
- Patched `brotli` and `curl` in the web console image.

## [4.3.3] - 2026-10-22

### Security

- Updated npm dependencies to address known vulnerabilities in `follow-redirects` and `vitest/mocker`.
- Patched `libx11` and `libxpm` in the web console image.

## [4.3.2] - 2026-10-14

### Fixed

- **Test durations in hours and days**: Fixed tests with ramp-up or hold-for in hours, days, or plain seconds that saved but failed to start.
- **ALB-ECS web console after stack updates**: Prevented console tasks from serving a stale build after a stack update.
- **Fargate task limits**: Enforced the Fargate vCPU quota when a run starts, instead of trusting a client-supplied task limit.

### Security

- Updated npm dependencies to address known vulnerabilities in `handlebars`, `brace-expansion`, and `braces`.
- Patched `zlib` and `tiff` in the web console image.
- Updated the load-tester base images to a newer Amazon Linux 2023 release.

## [4.3.1] - 2026-10-07

### Fixed

- **MCP client authentication**: Added OAuth callback URLs for Kiro, Claude, Cursor, VS Code/Copilot Chat, and OpenCode.
- **Web console test reliability**: Fixed leaked requests and outstanding animation frames that caused intermittent web application test failures.

### Security

- Updated npm dependencies to address known vulnerabilities in `axios`, `brace-expansion`, `fast-uri`, `source-map-js`, and `undici`.
- Refreshed container base images; upgraded `urllib3`, `pcre2`, `nghttp2-libs`, and `libpng`; and removed the unused RPM-provided pip installation.

## [4.3.0] - 2026-09-24

### Added

- **Native traffic-shape mode (preview)**: Run uploaded JMeter, k6, and Locust tests directly through their framework runners without DLT load-shape overrides. The script controls traffic and intended duration, while DLT controls task count per Region and enforces a safety duration of up to 24 hours. Existing scenarios remain in Standard mode.
- **Custom Python packages for Locust**: Install dependencies declared in a top-level `requirements.txt` from PyPI, or bundle wheels in a `packages/` directory for offline installation. This is supported in both Standard and Native modes.
- **MCP server write operations**: Optionally enable agents to upload scripts and create, update, delete, schedule, start, and stop load tests. Write operations remain disabled by default and are enforced through MCP tool visibility and IAM permissions.
- **CLI test management and automation**: Added scenario creation, updating, copying, deletion, cancellation, script uploads, run-history deletion, baseline management, JSON specifications, dry-run previews, CSV output, Native mode, and CI/CD performance gates.

### Changed

- **Web console scenario experience**: Redesigned scenario creation, details, and artifact views with contextual help, integrated regional capacity and traffic configuration, live-run refresh, and artifacts grouped by type with Region and file metadata.
- **Load-test failure reporting**: Added consistent setup and Region failure reasons, Native framework warnings, and retention of available partial results.
- **Regional stack compatibility**: Primary and regional stacks must all be upgraded to v4.3.0 before running tests.

### Fixed

- **Scenario lifecycle safety**: Prevented overlapping runs, starts while a previous ECS service is still draining, invalid late cancellations, and selection of incomplete runs as baselines.
- **CLI reliability**: Fixed browser login hangs, one-time schedule updates, start-time filtering, and artifact downloads for high-volume, scheduled, and legacy runs.
- **Removed regional stacks**: Kept scenarios viewable and deletable after a referenced regional stack is removed.
- **ZIP compatibility**: Accepted archives that record permission bits without explicit file-type bits.

### Security

- Hardened uploaded ZIP extraction and downloaded artifact handling against symlink traversal, zip-slip, path traversal, unsafe filenames, and terminal control characters.
- Protected CLI CSV exports against formula injection and enforced owner-only permissions for CLI configuration and credentials.
- Retained WAF and web-console logs for ten years and redacted authorization and cookie data from WAF logs.

## [4.2.6] - 2026-09-18

### Security

- Patched vitest npm package vulnerabilities.
- Patched load-tester base image to address vulnerabilities.

## [4.2.5] - 2026-09-09

### Security

- Patched the fast-uri npm, @humanfs/node, and js-yaml npm package vulnerabilities.
- Patched the web-console image to address vulnerabilities.

## [4.2.4] - 2026-09-02

### Security

- Patched libssl in the web-console image to address vulnerabilities.
- Updated the load-tester base image to a newer Amazon Linux 2023 digest.
- Patched the browserslist npm package vulnerability.

## [4.2.3] - 2026-08-19

### Security

- Patched the brace-expansion npm vulnerability by updating aws-cdk-lib in metrics-utils and infrastructure.
- Upgraded the web-console image python3 to address vulnerabilities.
- Updated the load-tester base image to a newer Amazon Linux 2023 digest, patching wget (CVE-2026-58469).

## [4.2.2] - 2026-08-12

### Fixed

- **Step Functions history limit on long tests**: Replaced single-execution polling with distributed map to handle tests that exceed the Step Functions history event limit.
- **CALCULATED_DURATION**: Fixed duration calculation that produced incorrect values in some instances.
- **Relaxed test and scenario name validation**: Loosened character restrictions on test and scenario names to accept a broader set of valid inputs.

### Security

- Patched npm vulnerabilities in js-yaml, nanoid, and react-router.
- Patched vulnerabilities in undici and fast-uri.
- Updated load-tester base image to address vulnerabilities.

## [4.2.1] - 2026-07-31

### Fixed

- **DevOps Agent description limit**: Truncated investigation descriptions to the AWS DevOps Agent size limit.

### Security

- Upgraded npm packages for security patching (postcss, react-router, esbuild via vite, curl)

## [4.2.0] - 2026-07-23

### Added

- **AWS DevOps Agent integration**: Register an AWS DevOps Agent Agent Space per deployment, trigger investigations from load test runs, and review findings from the web console. Adds Agent Space CRUD, test-connection, and investigation create, list, status, findings, cancel, and archive API routes.
- **Private load tester image**: Added a `LoadTesterImageUri` deployment parameter to pull the load tester image from a private ECR repository, enabling GovCloud and other restricted-registry deployments.
- **Save without running**: Added a Save action so run-now scenarios can be saved without immediately executing them.

### Changed

- **Agent Integration page**: Renamed the MCP Server page to Agent Integration and added a redirect from `/mcp-server` to `/agent-integration`.
- **Single-page scenario editor**: Replaced the multi-step create and edit wizard with a single-page form.
- **Faster scenarios list**: Track per-scenario test-run counts to speed up rendering with large numbers of scenarios.

### Fixed

- **Past schedule times**: Reject a schedule with a past date and time and return a clear validation error instead of a cryptic EventBridge failure.
- **Scheduling under ECS capacity limits**: Allow scheduling a future test even when current ECS capacity is exhausted.
- **Baseline test-run deletion**: Prevent deleting a test run that is set as the baseline.

## [4.1.5] - 2026-07-15

### Security

- Updated Docker base image (amazonlinux:2023-minimal) to latest sha256 digest
- Upgraded npm packages for security patching

## [4.1.4] - 2026-06-25

### Security

- Updated Docker base image (amazonlinux:2023-minimal) to latest sha256 digest
- Upgraded npm packages for security patching
- Upgraded libexpat to >= 2.8.1 to address security vulnerability

## [4.1.3] - 2026-06-19

### Security

- Upgraded npm packages for security patching
- Upgrade load-tester image library for security patching

## [4.1.2] - 2026-06-08

### Fixed

- Added missing package.json/lock from root directory

### Security

- Upgraded npm packages for security patching
- Upgrade web-console image library for security patching

## [4.1.1] - 2026-06-01

### Fixed

- **Unexpected task restart at large scale** - Disable AZ rebalancing for load test tasks and prevent replacement tasks from running load test
- **Missing `JVM_ARGS`** - Propagate base task definition env vars to load test tasks

### Security

- Upgraded npm packages for security patching
- Updated Docker base image (amazonlinux:2023-minimal) to latest sha256 digest

## [4.1.0] - 2026-05-13

### Added

- **Task Orchestration Rewrite** - Replaced the legacy step function orchestration with a new multi-region parallel architecture using Map states, EventBridge-routed failure handling, a regional sync barrier, fast failure detection for Taurus and JVM errors, and structured JSON logging in ECS tasks
- **Command-Line Interface (CLI)** - Added a TypeScript CLI for headless interaction with the DLT solution, supporting browser-based and token-based authentication, baseline comparison with semantic coloring, batch start, and single-file portable bundle via esbuild
- **ALB + ECS Web Console Deployment** - Added an alternative deployment option that hosts the web console on ALB with ECS Fargate via an nginx container, enabling deployment in restricted network environments
- **Headless Deployment Option** - Added an API-only deployment stack with no web console, designed for CLI and MCP-driven workflows
- **Partition-Aware Resource References** - Added partition-aware ARN construction and service endpoint resolution to support deployment in non-standard AWS partitions
- **Timezone-Aware Scheduling** - Added timezone selection to cron-based scheduling so users can schedule tests in their local timezone rather than UTC only
- **Cognito Hosted UI Authentication** - Added Cognito Hosted UI with UUID-based domain prefix, OAuth code flow, branded login page, and CloudWatch logging for the user pool
- **Version Compatibility Checks** - Added a version compatibility file that blocks and displays incompatible test runs when regional stacks are on a different version than the primary stack
- **New Version Notification** - Added a notification banner in the UI when a newer DLT version is available
- **Cancelled Test Run History** - Added cancelled test runs to the history table, now visible from the UI

### Changed

- **ARM64 Lambda Architecture** - Migrated all Lambda functions from x86_64 to ARM64 (Graviton2) for improved cost-performance
- **Backwards Compatibility (v3 to v4)** - Implemented a custom resource to migrate scheduled test payloads when upgrading from v3 to v4
- **Stack Tag Propagation** - Propagated stack-level CloudFormation tags to ECS tasks
- **Improved Cron Validation** - Replaced generic cron errors with field-specific error messages and corrected expiry date comparison to use end-of-day UTC
- **Improved Traffic Shape Validation** - Replaced single generic error with multiple granular error messages for traffic shape configuration

### Fixed

- **Premature Terminal States** - Deferred terminal status write to the final step function step to prevent tests from appearing complete before cleanup finishes
- **Scenario Deletion Safety** - Prevented scenario deletion while tests are in a non-terminal state; reject delete requests for running or cancelling scenarios with 409 Conflict
- **Race Condition in Scenario Creation** - Fixed a race condition that produced empty test scenarios
- **Regional Stack Crash** - Fixed unhandled TypeError on a deleted regional stack
- **Edit Scenario with Special Characters** - Fixed form population failure when editing scenarios containing special characters
- **Cancel Test Endpoint** - Fixed the web UI to use the correct API endpoint for the cancel test action
- **Auth Redirect Loops** - Fixed stale OAuth callback params and auth redirect race conditions
- **Result File Handling** - Updated test orchestration to handle result files in cases of task failures
- **EventBridge Rule Cleanup** - Cleaned up EventBridge rules created by scheduled tests as part of stack deletion, preventing orphaned rules

### Security

- **WAF Protection** - Added WAF WebACL with AWS managed rule groups for the ALB+ECS deployment
- **Cognito Refresh Token Rotation** - Enabled refresh token rotation to limit token reuse
- **Non-Root Web Console Container** - Configured the nginx-based web console container to run as a non-root user
- **CSP Hardening** - Reduced wildcards in Content Security Policy for CloudFront and dynamically generated CSP for ALB-ECS deployments
- **IoT Policy Scoping** - Scoped down overly permissive IoT policy to least-privilege
- **ECS Task Role Separation** - Split the shared ECS execution role into a dedicated task role scoped to only what the container workload requires
- **OAuth Scope Reduction** - Removed the overly permissive aws.cognito.signin.user.admin OAuth scope
- **Container Base Images** - Pinned both the load tester (amazonlinux:2023-minimal) and web console (nginx:alpine) container images to latest security-patched digests

## [4.0.16] - 2026-05-01

### Security

- Upgraded Apache Log4j Core from 2.22.1 to 2.25.4 (log4j-core, log4j-api, log4j-1.2-api, log4j-slf4j-impl)
- Updated Docker base image (amazonlinux:2023-minimal) to latest sha256 digest

## [4.0.15] - 2026-04-17

### Security

- Upgrade vulnerable npm and container image dependencies

## [4.0.14] - 2026-04-10

### Security

- Upgrade vulnerable npm dependencies
- Upgrade Lambda runtime from Node.js 20 to Node.js 24 to address [Issue #277](https://github.com/aws-solutions/distributed-load-testing-on-aws/issues/277)

## [4.0.13] - 2026-04-03

### Security

- Upgrade npm dependencies to address vulnerabilities in handlebars and lodash.

## [4.0.12] - 2026-03-19

### Security

- Updated Docker base image (amazonlinux:2023-minimal) to latest digest to incorporate latest OS-level security patches
- Regenerated package-lock.json files to pull in latest dependency resolutions, including:
  - Upgraded fast-xml-parser from 5.3.6 to 5.5.6 via npm overrides to address [GHSA-8gc5-j5rx-235r](https://github.com/advisories/GHSA-8gc5-j5rx-235r), [CVE-2026-27942](https://nvd.nist.gov/vuln/detail/CVE-2026-27942), [CVE-2026-25896](https://nvd.nist.gov/vuln/detail/CVE-2026-25896), and [CVE-2026-25128](https://nvd.nist.gov/vuln/detail/CVE-2026-25128)
  - Upgraded undici from 7.20.0 to 7.24.4 to address [CVE-2026-22036](https://nvd.nist.gov/vuln/detail/CVE-2026-22036) and [CVE-2026-1525](https://nvd.nist.gov/vuln/detail/CVE-2026-1525)
  - Upgraded @aws-sdk/xml-builder to 3.972.11 and @smithy/types to 4.13.1

## [4.0.11] - 2026-03-05

### Security

- Upgrade npm dependencies to address vulnerabilities in minimatch and rollup.
- Upgrade jackson-core, jackson-databind, and jackson-annotations to 2.18.6 to address [GHSA-72hv-8253-57qq](https://github.com/advisories/GHSA-72hv-8253-57qq)

## [4.0.10] - 2026-02-23

### Added

- Add support for k6 typescript scripts (#282)

### Changed

- Include CloudFormation parameters AutoUpdateContainerImage and DeployMcpServer in usage telemetry

### Fixed

- Remove conditions that disable the Auto Refresh button in the front-end
- Fix timezone conversion defects in the front-end
- Add HEAD permission to CORS to fix multi-part uploads (#293)

### Security

- Upgrade aws-sdk to resolve fast-xml-parser [CVE-2026-26278](https://avd.aquasec.com/nvd/cve-2026-26278)
- Replace uuid package with native crypto.randomUUID in order to comply with RFC 4122.

## [4.0.9] - 2026-02-11

### Changed

- Increased JMeter heap size for improved test stability

### Security

- Updated Docker base image (amazonlinux:2023-minimal) to latest digest to address HIGH severity vulnerabilities in curl, libcurl, gnupg2, libgcrypt, gnutls, systemd, and nettle
- Updated Docker base image (amazonlinux:2023-minimal) to address vulnerabilities in:
  - [CVE-2025-15467](https://nvd.nist.gov/vuln/detail/CVE-2025-15467) (openssl)
  - [CVE-2026-21945](https://nvd.nist.gov/vuln/detail/CVE-2026-21945) (java-21-amazon-corretto)
  - [CVE-2026-21932](https://nvd.nist.gov/vuln/detail/CVE-2026-21932) (java-21-amazon-corretto)
  - [CVE-2026-21441](https://nvd.nist.gov/vuln/detail/CVE-2026-21441) (python3.11-pip)
  - [CVE-2025-61731](https://nvd.nist.gov/vuln/detail/CVE-2025-61731) (libcap)
  - [CVE-2025-13151](https://nvd.nist.gov/vuln/detail/CVE-2025-13151) (libtasn1)
  - [CVE-2025-68973](https://nvd.nist.gov/vuln/detail/CVE-2025-68973) (gnupg2-minimal)
  - [CVE-2025-68119](https://nvd.nist.gov/vuln/detail/CVE-2025-68119) (libcap)
- Upgraded axios to 1.13.5 to address denial-of-service vulnerability in [CVE-2026-25639](https://nvd.nist.gov/vuln/detail/CVE-2026-25639)
- Pinned @aws-amplify/ui-react to version 6.13.2 and added lodash override (^4.17.23) to address prototype pollution vulnerability in [CVE-2020-8203](https://nvd.nist.gov/vuln/detail/CVE-2020-8203)

## [4.0.8] - 2026-02-04

### Security

- Upgrade aws-sdk to v3.981.0 to address vulnerability in [CVE-2026-25128](https://avd.aquasec.com/nvd/2026/cve-2026-25128/)

## [4.0.7] - 2026-01-29

### Added

- Update k6 from v0.58.0 to v1.5.0

### Security

- Upgrade python wheel tool to address vulnerabilities in [CVE-2026-24049](https://nvd.nist.gov/vuln/detail/CVE-2026-24049)

## [4.0.6] - 2026-01-22

### Security

- Remove jaraco.context after installing bzt in the DLT docker image in order to address vulnerabilities in [GHSA-58pv-8j8x-9vj2](https://github.com/advisories/GHSA-58pv-8j8x-9vj2).

## [4.0.5] - 2026-01-13

### Security

- Updated Docker base image (amazonlinux:2023-minimal) to address vulnerabilities in [CVE-2025-14087](https://nvd.nist.gov/vuln/detail/CVE-2025-14087) (glib2), [CVE-2025-66293](https://nvd.nist.gov/vuln/detail/CVE-2025-66293) (libpng), and [CVE-2025-13836](https://nvd.nist.gov/vuln/detail/CVE-2025-13836) (python3.11)
- Updated react-router-dom from 7.7.1 to 7.12.0 to address XSS vulnerabilities including SSR XSS in ScrollRestoration and XSS via Open Redirects

## [4.0.4] - 2025-01-07

### Changed

- Add TASK_COUNT environment variable to ECS tasks (#278)

### Fixed

- Prepend stack name to RegionalCFTemplate stack output and to the Cloudfront response header policy name so that those resources won't conflict when DLT is deployed in an account/region where another DLT stack already exists.

### Security

- Update qs package to v6.14.1 to address vulnerability in [CVE-2025-15284](https://avd.aquasec.com/nvd/cve-2025-15284)
- Modified the load tester Docker container to run as a non-root user for improved security posture.

## [4.0.3] - 2025-12-18

### Changed

- Allow parenthesis in test scenario names

### Security

- Update to address vulnerability in [CVE-2025-66221](https://nvd.nist.gov/vuln/detail/CVE-2025-66221)
- Update rhino to v1.7.14.1 to address vulnerability in [CVE-2025-66453](https://nvd.nist.gov/vuln/detail/CVE-2025-66453)

## [4.0.2] - 2025-12-09

### Changed

- `jetty-http` package has been reverted to a previous version to support [HTTP2](https://github.com/Blazemeter/jmeter-http2-plugin/blob/master/README.md) JMeter plugin.
- Improvements to cron-base scheduling with clarification between UTC and local time zones.

### Fixed

- Resolved issues related to zipped files when migrating from v3 for v4. Load tests created in v3 should now correctly reference the existing zip test script and be downloadable from the test scenario page.
- Fixed a bug where tags would not be saved when creating or updating a scheduled load test.
- Fixed a bug where non-integer http status code responses would fail to render in the results dashboard.

### Security

- Update to address vulnerability in [CVE-2025-66418](https://nvd.nist.gov/vuln/detail/CVE-2025-66418)
- Update to address vulnerability in [CVE-2025-66471](https://nvd.nist.gov/vuln/detail/CVE-2025-66471)
- Upgrade to the latest Amazon Linux base image SHA256 hash

## [4.0.1] - 2025-11-21

### Security

- Pin Amazon Linux base image to SHA256 hash in order to improve integrity, prevent tampering, and improve the reproducibility of builds across environments.

### Fixed

- Fix regression where load tests with zipped test scripts will fail to unzip when zipped without a parent directory.

## [4.0.0] - 2025-11-19

### Added

- **MCP Server Integration** - Added the ability for AI agents to programmatically create, run, and analyze load tests through Amazon Bedrock AgentCore
- **Live Data Visualization** - Added the ability to visualize live test data by region with auto-refresh functionality
- **Test Results Comparison** - Added the ability to highlight differences between
  test results and deviations from a reference baseline test
- **Tags for Test Scenarios** - Added the ability to tag test scenarios for easier searching and grouping
- **Downloadable Test Results** - Added the ability to download test results from the front-end

### Changed

- **User Interface** - A complete frontend rewrite built on React, the Cloudscape design system, and Redux state management

### Fixed

- **Cron Scheduling Issues** - Fixed cron expression parsing and validation
- **Infinite Fetching** - Fixed infinite fetching of test results

### Security

- **CloudFront Security Headers** - Added security headers policy with CSP, HSTS, Permissions-Policy, and CORP
- **Resolved Vulnerabilities** - Resolved security vulnerabilities in multiple npm and Python dependencies

## [3.4.6] - 2025-11-11

### Security

- Update to address vulnerability in [CVE-2025-6176](https://nvd.nist.gov/vuln/detail/CVE-2025-6176)
- Update to address vulnerability in [CVE-2025-58188](https://nvd.nist.gov/vuln/detail/CVE-2025-58188)

## [3.4.5] - 2025-11-03

### Security

- Update to address vulnerability in [CVE-2025-54988](https://nvd.nist.gov/vuln/detail/CVE-2025-54988)

## [3.4.4] - 2025-10-08

### Security

- Update the distributed-load-testing-on-aws-load-tester container to address vulnerability in libexpat

## [3.4.3] - 2025-09-19

### Fixed

- Resolve issue with regional templates failing to deploy

### Security

- Update axios to fix [CVE-2025-58754](https://nvd.nist.gov/vuln/detail/CVE-2025-58754)
- Update npm dependencies

## [3.4.2] - 2025-09-09

### Fixed

- Fixed Dockerfile to remove locust from excluded plugins installation list.

### Security

- Update Flask-Cors from 4.0.2 to 6.0.0 to fix [CVE-2024-6221](https://nvd.nist.gov/vuln/detail/CVE-2024-6221), [CVE-2024-6839](https://nvd.nist.gov/vuln/detail/CVE-2024-6839), [CVE-2024-6844](https://nvd.nist.gov/vuln/detail/CVE-2024-6844), [CVE-2024-6866](https://nvd.nist.gov/vuln/detail/CVE-2024-6866)
- Update setuptools to 80.9.0 to fix [CVE-2025-47273](https://nvd.nist.gov/vuln/detail/CVE-2025-47273) and [CVE-2024-6345](https://nvd.nist.gov/vuln/detail/CVE-2024-6345)
- Update pip to 25.2 to fix [CVE-2023-5752](https://nvd.nist.gov/vuln/detail/CVE-2023-5752)
- Update Jetty HTTP/2 to fix [CVE-2025-5115](https://nvd.nist.gov/vuln/detail/CVE-2025-5115)

## [3.4.1] - 2025-08-11

### Security

- Update libxml2 to fix [CVE-2025-49794](https://nvd.nist.gov/vuln/detail/CVE-2025-49794)
- Update libxml2 to fix [CVE-2025-49795](https://nvd.nist.gov/vuln/detail/CVE-2025-49795)
- Update libxml2 to fix [CVE-2025-49796](https://nvd.nist.gov/vuln/detail/CVE-2025-49796)
- Update java-21-amazon-corretto to fix [CVE-2025-30749](https://nvd.nist.gov/vuln/detail/CVE-2025-30749)
- Update java-21-amazon-corretto to fix [CVE-2025-50106](https://nvd.nist.gov/vuln/detail/CVE-2025-50106)
- Update java-21-amazon-corretto to fix [CVE-2025-50049](https://nvd.nist.gov/vuln/detail/CVE-2025-50049)

### Fixed

- Fixed issue pertaining to [Issue #244](https://github.com/aws-solutions/distributed-load-testing-on-aws/issues/244)

### Added

- Add stable tag feature to get patched version of the solution ecr image.

## [3.4.0] - 2025-07-23

### Added

- Added support for K6 framework
- Added support Locust framework
- Added MQTT protocol performance testing through Locust framework

### Removed

- ServiceCatalog Application Registry integration

### Fixed

- Fixed issues pertaining to [Issue #187](https://github.com/aws-solutions/distributed-load-testing-on-aws/issues/187)
- Fixed issue pertaining to [Issue #191](https://github.com/aws-solutions/distributed-load-testing-on-aws/issues/191)

### Security

- Update form-data to fix [CVE-2025-7783](https://avd.aquasec.com/nvd/cve-2025-7783)

## [3.3.10] - 2025-07-01

### Security

- Update python-setuptools to resolve [CVE-2025-47273](https://alas.aws.amazon.com/cve/json/v1/CVE-2025-47273.json)
- Update glibc to resolve [CVE-2025-4802](https://alas.aws.amazon.com/cve/json/v1/CVE-2025-4802.json)
- Updated webpack-dev-server for [CVE-2025-30360](https://nvd.nist.gov/vuln/detail/CVE-2025-30360)
- Updated http-proxy-middleware for [CVE-2025-32996](https://nvd.nist.gov/vuln/detail/CVE-2025-32996)
- Updated esbuild for [GHSA-67mh-4wv8-2f99](https://github.com/advisories/GHSA-67mh-4wv8-2f99)

## [3.3.9] - 2025-06-09

### Security

- Update Jmeter to 5.6.3 to resolve issue with groovy scripts.
- Update Jmeter-plugin-manager to 1.11 to resolve [CVE-2025-48734](https://nvd.nist.gov/vuln/detail/CVE-2025-48734)
- Remove setuptools older distributions in the ECR Image.

## [3.3.8] - 2025-05-22

### Security

- Update sqllite-libs to fix [CVE-2022-46908](https://alas.aws.amazon.com/cve/json/v1/CVE-2022-46908.json)
- Update setuptools to fix [CVE-2025-47273](https://www.cve.org/CVERecord?id=CVE-2025-47273)

## [3.3.7] - 2025-05-06

### Security

- Update h11 to 0.16.0 to fix [CVE-2025-43859](https://nvd.nist.gov/vuln/detail/CVE-2025-43859)

## [3.3.6] - 2025-04-16

### Security

- Change Dockerfile base image reference from blazemeter/taurus:1.16.38 to amazonlinux:2023-minimal to resolve vulnerabilities.
- Update aws-cdk-lib to 2.189.0 to fix [GHSA-qq4x-c6h6-rfxh](https://github.com/aws/aws-cdk/security/advisories/GHSA-qq4x-c6h6-rfxh)

### Changed

- Updated Dockerfile results in an [image of size 424 MB instead of the earlier 2.2 GB](https://gallery.ecr.aws/aws-solutions/distributed-load-testing-on-aws-load-tester), this results in improved test start times, depending on the task count, a 500 task count tests starts 40% faster than the previous version of the solution.
- Updating lambda runtimes to use node-20

## [3.3.5] - 2025-03-17

### Security

- Library updates to address [Possible SSRF and Credential Leakage via Absolute URL in axios Requests](https://avd.aquasec.com/nvd/cve-2025-27152)

## [3.3.4] - 2025-02-06

### Security

- `path-to-regexp` to mitigate [CVE-2024-52798](https://nvd.nist.gov/vuln/detail/CVE-2024-52798)
- `nanoid` to mitigate [CVE-2024-55565](https://nvd.nist.gov/vuln/detail/CVE-2024-55565)

### Fixed

- Update tika-core to v1.28.4 to fix upload file issues in jmeter scripts

## [3.3.3] - 2024-11-22

### Security

- Update `cross-spawn` to mitigate [CVE-2024-21538](https://nvd.nist.gov/vuln/detail/CVE-2024-21538)
- Update `Werzeug` to mitigate [CVE-2024-49767](https://nvd.nist.gov/vuln/detail/CVE-2024-49767)

### Fixed

- Update tika-core to v3.0.0 to resolve [Issue #214](https://github.com/aws-solutions/distributed-load-testing-on-aws/issues/214)

### Changed

- Updates on metrics collection process

## [3.3.2] - 2024-11-01

### Security

- `http-proxy-middleware` to mitigate [CVE-2024-21536](https://nvd.nist.gov/vuln/detail/CVE-2024-21536)
- Bumping cryptography to v43.0.1 in docker image to mitigate [pyca/cryptography has a vulnerable OpenSSL included in cryptography wheels](https://github.com/advisories/GHSA-h4gh-qq45-vh27)
- Bumping setuptool to 65.5.1 in docker image to mitigate [CVE-2022-40897](https://nvd.nist.gov/vuln/detail/CVE-2022-40897)

### Fixed

- Fixed bug pertain to start button not working properly [Issue #218](https://github.com/aws-solutions/distributed-load-testing-on-aws/issues/218)

## [3.3.1] - 2024-10-02

### Security

- `rollup` to mitigate [CVE-2024-4067](https://github.com/advisories/GHSA-952p-6rrq-rcjv)

### Fixed

- Fixed API response to 404 NOT_FOUND from 400 BAD_REQUEST for when retrieving/deleting an invalid test

## [3.3.0] - 2024-09-16

### Added

- Added cron scheduling [Issue #84](https://github.com/aws-solutions/distributed-load-testing-on-aws/issues/84)
- Added jtl report to s3 bucket logs [Issue #150](https://github.com/aws-solutions/distributed-load-testing-on-aws/issues/150)
- Added enhanced mechanism to collect Anonymized Metrics Feature
- Added new integration tests

### Fixed

- Fixed issues pertaining to [Issue #193](https://github.com/aws-solutions/distributed-load-testing-on-aws/issues/193)

### Security

- `micromatch` to mitigate [CVE-2024-4067](https://github.com/advisories/GHSA-952p-6rrq-rcjv)
- `webpack` to mitigate [CVE-2024-43788](https://github.com/advisories/GHSA-4vvj-4cpr-p986)
- `path-to-regexp` to mitigate [CVE-2024-45296](https://github.com/advisories/GHSA-9wv6-86v2-598j)
- `serve-static` to mitigate [CVE-2024-43800](https://github.com/advisories/GHSA-cm22-4g7w-348p)
- `body-parser` to mitigate [CVE-2024-45590](https://github.com/advisories/GHSA-qwcr-r2fm-qrc7)
- `express` to mitigate [CVE-2024-43796](https://github.com/advisories/GHSA-qw6h-vgh9-j6wx)
- `send` to mitigate [CVE-2024-43799](https://github.com/advisories/GHSA-m6fv-jmcg-4jfg)
- `Flask_Cors` on Docker image to mitigate [CVE-2024-6221](https://github.com/advisories/GHSA-hxwh-jpp2-84pm)

### Changed

- Updated aws-cdk to 2.155.0
- Updated aws-cdk-lib to 2.155.0
- Updated @aws-cdk/aws-servicecatalogappregistry-alpha to 2.155.0-alpha.0

## [3.2.11] - 2024-08-19

### Changed

- Updated taurus from 1.16.31 to 1.16.34
- Updated axios to 1.7.4 to mitigate [CVE-2024-39338](https://nvd.nist.gov/vuln/detail/CVE-2024-39338)
- Updated urllib3 to 2.2.2 to mitgate [CVE-2024-37891](https://nvd.nist.gov/vuln/detail/CVE-2024-37891)
- Updated Werkzeug to 3.0.3 to mitigate [CVE-2024-34069](https://nvd.nist.gov/vuln/detail/CVE-2024-34069)
- Updated cryptography to 42.0.6 to mitigate [CVE-2024-2511](https://nvd.nist.gov/vuln/detail/CVE-2024-2511)

## [3.2.10] - 2024-08-02

### Changed

- Updated dnsjava jar on docker image to 3.6.1 to mitigate security vulnerability [CVE-2023-50387](https://nvd.nist.gov/vuln/detail/CVE-2023-50387)
- Updated fast-xml-parser to 4.4.1 to mitigate [CVE-2024-41818](https://avd.aquasec.com/nvd/cve-2024-41818)

### Fixed

- Fixed issues pertaining to discrepency between the sum of failed response codes number and total number of error count

## [3.2.9] - 2024-06-21

### Changed

- Updated braces from 3.0.2 to 3.0.3 to mitigate security vulnerability [CVE-2024-4068](https://avd.aquasec.com/nvd/2024/cve-2024-4068)
- Updated ejs from 3.1.9 to 3.1.10 to mitigate security vulnerability [CVE-2024-33883](https://avd.aquasec.com/nvd/2024/cve-2024-33883)
- Updated ws from 7.5.9 to 7.5.10 to mitigate security vulnerability [CVE-2024-37890](https://github.com/advisories/GHSA-3h5v-q93c-6h6q)
- Updated json-path from 2.7.0 to 2.9.0 to mitigate security vulnerability [CVE-2023-51074](https://nvd.nist.gov/vuln/detail/CVE-2023-51074)
- Updated taurus from 1.16.29 to 1.16.31

## [3.2.8] - 2024-04-15

### Changed

- Updated webpack-dev-middleware from 5.3.3 to 5.3.4 to resolve security vulnerability [CVE-2024-29180](https://nvd.nist.gov/vuln/detail/CVE-2024-29180)
- Updated express from 4.18.1 to 4.19.2 to resolve security vulnerability [CVE-2024-29041](https://nvd.nist.gov/vuln/detail/CVE-2024-29041)
- Updated follow-redirects from 1.15.4 to 1.15.6 to resolve security vulnerability [CVE-2024-28849](https://nvd.nist.gov/vuln/detail/CVE-2024-28849)
- Updated docker image to resolve security vulnerabilities

### Fixed

- Fixed issues pertaining to [Issue #170](https://github.com/aws-solutions/distributed-load-testing-on-aws/issues/170)
- Fixed issues pertaining the update stack problem from versions before DLT v3.2.6 to DLT versions after 3.2.6.

## [3.2.7] - 2024-03-11

### Fixed

- Fixed CHANGELOG for v3.2.6

### Added

- Added package-lock.json

## [3.2.6] - 2024-03-06

### Changed

- Updated version of taurus from v1.16.27 to v1.16.29
- Updated version of chart.js from v3.9.1 to v4.1.1
- Updated version of react from v17.0.2 to v18.2.0
- Updated version of react-dom from v17.0.2 to v18.2.0
- Updated version of aws-amplify from v4.3.31 to v6.0.17
- Updated version of @aws-amplify/pubsub from v4.4.10 to v6.0.17
- Updated version of @aws-amplify/ui-react from v1.2.26 to v6.1.4
- Removed moment.js as the library was in maintenance mode. Replaced with javascript built-in date objects
- Updated Jmeter dependencies and taurus dependencis within the docker image to enhance the security of the docker image

### Fixed

- Bug fix to resolve issue with graph not showing on scheduled tests [Issue #158](https://github.com/aws-solutions/distributed-load-testing-on-aws/issues/158)
- Bug fix created by changes of the ECS account setting and enabling Tag Resource Authorization as default settings [Issue #162](https://github.com/aws-solutions/distributed-load-testing-on-aws/issues/162)
- Bug fix to resolve issue with running the tests on OPT-IN regions [Issue #163](https://github.com/aws-solutions/distributed-load-testing-on-aws/issues/163)

## [3.2.5] - 2024-01-11

### Changed

- Updated version of taurus image to 1.16.27
- Updated Jmeter dependencies and taurus dependencis within the docker image to enhance the security of the docker image
- Updated version of "@aws-solutions-constructs/aws-cloudfront-s3" from 2.46.0 to 2.48.0
- Updated version of "@aws-cdk/aws-servicecatalogappregistry-alpha" from 2.108.0-alpha.0 to 2.121.1-alpha.0

### Fixed

- Bug fix to resolve issues with automatic plugins installation [Issue #152](https://github.com/aws-solutions/distributed-load-testing-on-aws/issues/152)

## [3.2.4] - 2023-11-10

### Changed

- Updating lambda runtimes to use node-18
- Updated version of taurus image to 1.16.26
- Updated Jmeter dependencies and taurus dependencis within the docker image to enhance the security of the docker image

### Fixed

- Bug fix to resolve issues with our recurring schedulers [Issue #141](https://github.com/aws-solutions/distributed-load-testing-on-aws/issues/141)
- Bug fix to resolve issues with deploying to distant regions as additional regions to the main region [Issue #138](https://github.com/aws-solutions/distributed-load-testing-on-aws/issues/138)

## [3.2.3] - 2023-10-05

### Fixed

- Bug fix to resolve Multipart upload for files bigger than 5MB
- Bug fix to show success codes other than 200
- Bug fix to reoslve [Issue #131](https://github.com/aws-solutions/distributed-load-testing-on-aws/issues/131)
- Updating CDK libraries to latest version to allow deployment in some form in Israel Region
- Fixing Security Hotspots and resolving codesmells
- Updating the Docker Image to the latest version

## [3.2.2] - 2023-06-29

### Fixed

- Bug fix to resolve issue with Start button on Details page
- Bug fix to resolve issue with Sign Out button not working
- Updated to react-scripts "5.0.1"
- Removed @aws-amplify/ui-componenet as it was deprecated

## [3.2.1] - 2023-04-17

### Fixed

- Add ownership parameter to S3 logging bucket to account for [changes in S3 default behavior](https://docs.aws.amazon.com/AmazonS3/latest/userguide/create-bucket-faq.html).

## [3.2.0] - 2023-03-09

### Added

- Task limits based on on-demand vCPU quotas for the account along with currently running Fargate tasks.
  - Table to the console when creating a test to visualize available Fargate quotas.
- Auto-refresh functionality
- eslint and prettier formatting

### Fixed

- Bug fix for [Issue #115](https://github.com/aws-solutions/distributed-load-testing-on-aws/issues/115) where Step Functions hits a task execution limit.
- Bug fix for [Issue #115](https://github.com/aws-solutions/distributed-load-testing-on-aws/issues/115) where test does not cancel properly.
- CloudWatch Dashboards link in console
- Deletion of CloudWatch Dashboards on test deletion

### Security

- Updated to bootstrap 5
- Updated to blazemeter/taurus version 1.16.9

## [3.1.1] - 2022-11-18

### Fixed

- Bug fix for [Issue #111](https://github.com/aws-solutions/distributed-load-testing-on-aws/issues/111) where a CloudFormation bug would occasionally cause deployments to fail.

## [3.1.0] - 2022-11-10

### Added

- Added AppRegistryAWS Service Catalog AppRegistry support for all deployments of the solution.
  - Due to current limitations of AppRegistry, a separate instance of AppRegistry is launched for each region that this solution is deployed to.

## [3.0.0] - 2022-08-24

⚠ BREAKING CHANGES
Version 3.0.0 does not support upgrading from previous versions.

### Added

- Merge [#71](https://github.com/aws-solutions/distributed-load-testing-on-aws/pull/71) by [@pyranja](https://github.com/pyranja)
- Multi-region load test support
  - Template for secondary regions
  - Menu option for region management
  - Region selection in test creation
  - Results viewable by region
- Real time data on UI for running tests
- Upload bzt log, as well as jmeter log, out, and err logs to S3
- Link to S3 test results in the test details
- Logging for failed tasks

### Changed

- History moved to separate table
- History view moved to modal rather than separate link
- Updated to CDK V2

### Fixed

- Bug fix for long running containers by adding timeout to sockets
- Bug fix port issues by handing SIGTERM properly
- Bug fix for graceful failure when leader task fails
- Bug fix for tasks which launched but failed to provision

### Removed

- Sleep between runTask API calls

## [2.0.2] - 2022-03-31

### Added

- Enabled encryption in transit for the logging S3 bucket.

## [2.0.1] - 2021-12-13

Version 2.0.1 supports upgrading from version 2.0.0 but not from version 1.3.0 and below

> **Note**: When upgrading from version 2.0.0 to 2.0.1, make sure to clear CloudFront and browser cache to avoid image issues.

### Changed

- Updated AWS SDK version in development dependencies for AWS Lambda functions
- Bug fix to resolve issue with displaying a large number of tests
- Bug fix for error _finalResults function error ValidationException: Item size to update has exceeded the maximum allowed size_
- Merge [#64](https://github.com/aws-solutions/distributed-load-testing-on-aws/pull/64) from [@rmdashrfslash](https://github.com/rmdashrfslash)

## [2.0.0] - 2021-09-30

⚠ BREAKING CHANGES
Version 2.0.0 does not support upgrading from previous versions.

### Added

- Support to view complete data from previous test runs, including test configuration, test data, and Amazon CloudWatch dashboards
  - Results History now has a `View details` link to display data from previous test runs
- Support for an existing Amazon VPC
- Launch Fargate tasks in multiple availability zones
- Using AWS CDK source code to generate the AWS CloudFormation template

### Changed

- Results History displays:
  - Run Time
  - Task Count
  - Concurrency
  - Average Response Time
  - Success %
- Tags created in CloudFormation propagated to Fargate test tasks
- Test ids only contain alphanumeric characters

### Removed

- Remove AWS CodePipeline, AWS CodeBuild, and Amazon ECR image repository resource creation by AWS CloudFormation stack
  - The solution's container image is stored in a public ECR image repository managed by AWS
- Remove `ECRChecker` lambda function and state machine stage

## [1.3.0] - 2021-04-30

### Added

- Support for up to 1000 tasks
  - Added TaskCanceler lambda to cancel tasks
  - Added steps in step function to support launching 1000 tasks
  - Added StartedBy tag to tasks for use by task listing functions
  - Modified all ECS task listing functions to support listing 1000 tasks
  - Modified TaskRunning lambda function to support being called multiple times from step functions
- Tests start simultaneously
  - Added ecscontroller.py to container package
  - Added ecslistener.py to container package
  - TaskRunner lambda launches worker tasks first, then leader task once workers are running
- Run tests concurrently
  - Removed disabling of submit buttons if there is a test running
  - Unbuffered bzt output and added test Id to CloudWatch logs for access to test specific logs
- Added support for Docker Hub login
  - Added Secrets manager parameter to include secret containing Docker Hub credentials
- Included more metrics
  - Added virtual users, failures, and successes to graph
  - Added individual CloudWatch dashboards and widget for each metric for real time results
- Added support for scheduling tests
  - Added scheduling options to form
  - Added scheduled CloudWatch rules to start tests on schedule
- Added next run and recurrence to dashboard page in UI
- Added recurrence to details page in UI
- Added SolutionId and TestId tag to Fargate tasks and SolutionId tag to API Gateway

### Changed

- Merge [#50](https://github.com/aws-solutions/distributed-load-testing-on-aws/pull/50/) by [@naxxster](https://github.com/naxxster)
- Increased Task Count limits
- Changed ETA for running tasks to be dynamic based on number of tasks
- Increased task cpu and memory to handle increased cpu load
- Package versions
- Improved unit tests
- UI changes
  - Changed update button to edit in details page
  - Changed submit button to "Run Now" or "Schedule" in create page
  - Changed details URL to include test id
  - Changed concurrency message to provide guidelines to determine max concurrency

### Removed

- Concurrency Limits
- Removed aggregated CloudWatch dashboard and metric

## [1.2.0] - 2020-12-17

### Added

- JMeter input file support and plugins support
  - JMeter input files should be zipped with the JMeter script file.
  - Add `jetty-*.jar` files to the Amazon ECR to support JMeter HTTP/2 plugin:
    - <https://github.com/Blazemeter/jmeter-http2-plugin>
    - <https://stackoverflow.com/questions/62714281/http-2-request-with-jmeter-fails-with-nullsession-jetty-alpn>
    - <https://webtide.com/jetty-alpn-java-8u252/>
    - See the latest `jetty-*.jar` files in the [Maven repository](https://mvnrepository.com/):
      - [jetty-alpn-client](https://mvnrepository.com/artifact/org.eclipse.jetty/jetty-alpn-client)
      - [jetty-alpn-openjdk8-client](https://mvnrepository.com/artifact/org.eclipse.jetty/jetty-alpn-openjdk8-client)
      - [jetty-client](https://mvnrepository.com/artifact/org.eclipse.jetty/jetty-client)
      - [jetty-http](https://mvnrepository.com/artifact/org.eclipse.jetty/jetty-http)
      - [jetty-io](https://mvnrepository.com/artifact/org.eclipse.jetty/jetty-io)
      - [jetty-util](https://mvnrepository.com/artifact/org.eclipse.jetty/jetty-util)
- UI Detail page
  - Sub test results by labels
  - Requests per second
  - Complete task counts
- Check if Amazon ECR is ready before running the test
- More error handlings in AWS Step Functions
  - If any error happens in any steps, the Lambda function updates the test status to `FAILED`.
  - If any AWS Fargate tasks are possibly hanged forever, the `task-status-checker` Lambda function stops the tasks.
  - When there is no result in the S3 bucket, it regards the result as `FAILED`.

### Changed

- Use `Promise.all()` in `results-parser` to improve the performance
- Correct average bandwidth on the Detail page
- Packages version
- Fix occasional wrong test duration time on the report
- Dashboard order by `Last Run (UTC)`
- Maximum upload file size to 50MB to support JMeter input files

## [1.1.0] - 2020-09-30

### Added

- JMeter support with `jmx` script: [Issue #3](https://github.com/aws-solutions/distributed-load-testing-on-aws/issues/3)
- Add `START` button on details page
- Add `CANCEL` button on create page
- Add AWS Step Functions to run tasks and update result instead of Amazon DynamoDB and Amazon SQS
- Add `BucketEncryption` for `ConsoleBucket`
- Add API Gateway logging

### Changed

- Merge [#15](https://github.com/aws-solutions/distributed-load-testing-on-aws/pull/15/) by [@afittz](https://github.com/afittz)
- Merge [#16](https://github.com/aws-solutions/distributed-load-testing-on-aws/pull/16/) by [@Patrick-56Bit](https://github.com/Patrick-56Bit)
- Change `LAST RAN` to `STARTED AT` and add `ENDED AT` information when test is completed
- Change CodeBuild image to `aws/codebuild/standard:4.0`
- Update Node.js version from 10.x to 12.x
- All Amazon S3 buckets do not allow public access.

### Removed

- Amazon SQS queue
- Amazon DynamoDB Results table

## [1.0.0] - 2019-11-14

### Added

- CHANGELOG version 1.0.0 release
