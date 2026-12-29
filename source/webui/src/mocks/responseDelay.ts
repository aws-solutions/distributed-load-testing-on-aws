// Copyright Amazon.com, Inc. or its affiliates. All Rights Reserved.
// SPDX-License-Identifier: Apache-2.0

/**
 * How long a mock API response waits before it is sent. The browser mocks for local development
 * wait 200 ms, so pages show their loading states. setupTests.ts sets 0 for the unit tests; a test
 * that needs a request to stay in flight uses its own handler with `ok(payload, ms)` from
 * handlers.ts or msw's `delay()`.
 */
let responseDelayMs = 200;

export const mockResponseDelay = (): number => responseDelayMs;

export function setMockResponseDelay(milliseconds: number): void {
  responseDelayMs = milliseconds;
}
