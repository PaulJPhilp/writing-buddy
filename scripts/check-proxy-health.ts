#!/usr/bin/env bun

import { checkServerHealth } from "../services/notionService.js";

interface HealthCheckOptions {
  url: string;
  timeout?: number;
  verbose?: boolean;
  detailed?: boolean;
  endpoints?: string[];
}

interface HealthCheckResult {
  endpoint: string;
  status: "healthy" | "unhealthy" | "timeout" | "error";
  responseTime?: number;
  statusCode?: number;
  error?: string;
  headers?: Record<string, string>;
}

function parseArgs(): HealthCheckOptions {
  const args = process.argv.slice(2);
  let url = "";
  let verbose = false;
  let detailed = false;
  let timeout = 5000;
  let endpoints: string[] = [];

  for (let i = 0; i < args.length; i++) {
    switch (args[i]) {
      case "--url":
      case "-u":
        url = args[++i] || "";
        break;
      case "--verbose":
      case "-v":
        verbose = true;
        break;
      case "--detailed":
      case "-d":
        detailed = true;
        break;
      case "--timeout":
      case "-t":
        timeout = Number.parseInt(args[++i] || "5000", 10);
        break;
      case "--endpoints":
      case "-e": {
        const endpointList = args[++i] || "";
        endpoints = endpointList.split(",").map((e) => e.trim());
        break;
      }
      case "--help":
      case "-h":
        console.log(`
Usage: bun check-proxy-health.ts [options]

Options:
  -u, --url <url>         Proxy server URL to check (required)
  -t, --timeout <ms>      Timeout in milliseconds (default: 5000)
  -v, --verbose           Enable verbose output
  -d, --detailed          Enable detailed health checks (multiple endpoints)
  -e, --endpoints <list>  Comma-separated list of endpoints to check
  -h, --help             Show this help message

Health Check Process:
  1. 🌐 Server Availability Check - Tests basic connectivity
  2. 🔍 Health Check - Tests specific endpoints (basic or detailed)

Examples:
  bun scripts/check-proxy-health.ts --url http://localhost:3000
  bun scripts/check-proxy-health.ts -u https://my-proxy.com -v -d
  bun scripts/check-proxy-health.ts -u http://localhost:3000 --timeout 10000 --detailed
  bun scripts/check-proxy-health.ts -u http://localhost:3000 -e "/api/health,/api/articles/list"
`);
        process.exit(0);
    }
  }

  if (!url) {
    console.error("Error: --url is required");
    console.log("Use --help for usage information");
    process.exit(1);
  }

  return { url, timeout, verbose, detailed, endpoints };
}

async function checkServerAvailability(
  baseUrl: string,
  timeout: number
): Promise<{ available: boolean; error?: string; responseTime?: number }> {
  const startTime = Date.now();

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    // Try to connect to the server with a simple HEAD request
    const response = await fetch(baseUrl, {
      method: "HEAD",
      signal: controller.signal,
      headers: {
        "User-Agent": "Health-Check-Script/1.0",
      },
    });

    clearTimeout(timeoutId);
    const responseTime = Date.now() - startTime;

    return {
      available: true,
      responseTime,
    };
  } catch (error) {
    const responseTime = Date.now() - startTime;

    if (error instanceof Error && error.name === "AbortError") {
      return {
        available: false,
        error: `Server connection timed out after ${timeout}ms`,
        responseTime,
      };
    }

    return {
      available: false,
      error: error instanceof Error ? error.message : String(error),
      responseTime,
    };
  }
}

async function checkEndpoint(
  baseUrl: string,
  endpoint: string,
  timeout: number
): Promise<HealthCheckResult> {
  const url = `${baseUrl.replace(/\/$/, "")}${endpoint}`;
  const startTime = Date.now();

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    // Determine the correct HTTP method and payload based on endpoint
    const isHealthEndpoint = endpoint === "/api/health";
    const isArticlesEndpoint = endpoint.startsWith("/api/articles/");

    const requestOptions: RequestInit = {
      method: isHealthEndpoint ? "GET" : "POST",
      signal: controller.signal,
      headers: {
        "User-Agent": "Health-Check-Script/1.0",
        Accept: "application/json, text/plain, */*",
        "Content-Type": "application/json",
      },
    };

    // Add JSON payload for POST endpoints
    if (!isHealthEndpoint) {
      requestOptions.body = JSON.stringify({
        source: "blog",
        ...(endpoint === "/api/articles/get" ? { pageId: "test-page-id" } : {}),
        ...(endpoint === "/api/articles/update"
          ? { pageId: "test-page-id", patch: {} }
          : {}),
        ...(endpoint === "/api/articles/create" ? { data: {} } : {}),
      });
    }

    const response = await fetch(url, requestOptions);

    clearTimeout(timeoutId);
    const responseTime = Date.now() - startTime;

    const headers: Record<string, string> = {};
    response.headers.forEach((value, key) => {
      headers[key] = value;
    });

    return {
      endpoint,
      status: response.ok ? "healthy" : "unhealthy",
      responseTime,
      statusCode: response.status,
      headers,
    };
  } catch (error) {
    const responseTime = Date.now() - startTime;

    if (error instanceof Error && error.name === "AbortError") {
      return {
        endpoint,
        status: "timeout",
        responseTime,
        error: `Request timed out after ${timeout}ms`,
      };
    }

    return {
      endpoint,
      status: "error",
      responseTime,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}

async function runDetailedHealthCheck(
  baseUrl: string,
  timeout: number,
  endpoints: string[]
): Promise<HealthCheckResult[]> {
  const defaultEndpoints = [
    "/",
    "/api/health",
    "/api/articles/list",
    "/api/articles/get",
    "/api/articles/update",
    "/api/articles/create",
  ];

  const endpointsToCheck = endpoints.length > 0 ? endpoints : defaultEndpoints;

  const results: HealthCheckResult[] = [];

  for (const endpoint of endpointsToCheck) {
    const result = await checkEndpoint(baseUrl, endpoint, timeout);
    results.push(result);
  }

  return results;
}

function formatResults(results: HealthCheckResult[], verbose: boolean): void {
  console.log("\n📊 Health Check Results:");
  console.log("=".repeat(60));

  let healthyCount = 0;
  let totalResponseTime = 0;
  let responseCount = 0;

  for (const result of results) {
    const statusIcon = {
      healthy: "✅",
      unhealthy: "⚠️",
      timeout: "⏱️",
      error: "❌",
    }[result.status];

    const statusText = result.status.toUpperCase();
    const responseTime = result.responseTime
      ? `${result.responseTime}ms`
      : "N/A";

    console.log(
      `${statusIcon} ${result.endpoint.padEnd(25)} ${statusText.padEnd(
        10
      )} ${responseTime.padEnd(8)}`
    );

    if (result.statusCode) {
      console.log(`   Status Code: ${result.statusCode}`);
    }

    if (result.error) {
      console.log(`   Error: ${result.error}`);
    }

    if (verbose && result.headers) {
      console.log("   Headers:");
      for (const [key, value] of Object.entries(result.headers)) {
        console.log(`     ${key}: ${value}`);
      }
    }

    if (result.status === "healthy") {
      healthyCount++;
    }

    if (result.responseTime) {
      totalResponseTime += result.responseTime;
      responseCount++;
    }

    console.log("");
  }

  const healthPercentage = (healthyCount / results.length) * 100;
  const avgResponseTime =
    responseCount > 0 ? totalResponseTime / responseCount : 0;

  console.log("📈 Summary:");
  console.log(
    `   Overall Health: ${healthPercentage.toFixed(1)}% (${healthyCount}/${
      results.length
    } endpoints)`
  );
  console.log(`   Average Response Time: ${avgResponseTime.toFixed(0)}ms`);

  if (healthPercentage === 100) {
    console.log("🎉 All endpoints are healthy!");
  } else if (healthPercentage >= 50) {
    console.log("⚠️  Some endpoints have issues");
  } else {
    console.log("🚨 Critical issues detected");
  }
}

async function main() {
  const options = parseArgs();

  if (options.verbose) {
    console.log(`🔍 Checking proxy server health at: ${options.url}`);
    console.log(`⏱️  Timeout: ${options.timeout}ms`);
    console.log(`📋 Mode: ${options.detailed ? "Detailed" : "Basic"}`);
  }

  try {
    // First, check if the server is available at all
    console.log("🌐 Checking server availability...");
    const availability = await checkServerAvailability(
      options.url,
      options.timeout ?? 5000
    );

    if (!availability.available) {
      console.log("❌ Server is not running or unreachable");
      console.log(`   Error: ${availability.error}`);
      if (availability.responseTime) {
        console.log(`   Response Time: ${availability.responseTime}ms`);
      }
      console.log("\n💡 Troubleshooting tips:");
      console.log("   • Check if the server is running");
      console.log("   • Verify the URL is correct");
      console.log("   • Check network connectivity");
      console.log("   • Ensure firewall isn't blocking the connection");
      process.exit(1);
    }

    console.log(`✅ Server is reachable (${availability.responseTime}ms)`);

    if (options.detailed) {
      console.log("\n🔍 Running detailed endpoint checks...");
      const results = await runDetailedHealthCheck(
        options.url,
        options.timeout ?? 5000,
        options.endpoints ?? []
      );

      formatResults(results, options.verbose ?? false);

      const allHealthy = results.every((r) => r.status === "healthy");
      process.exit(allHealthy ? 0 : 1);
    } else {
      // Basic health check
      console.log("\n🔍 Running basic health check...");
      const isHealthy = await checkServerHealth(options.url);

      if (isHealthy) {
        console.log("✅ Proxy server is healthy");
        process.exit(0);
      } else {
        console.log(
          "❌ Proxy server is unhealthy (server is reachable but health check failed)"
        );
        process.exit(1);
      }
    }
  } catch (error) {
    console.error(
      "❌ Health check failed:",
      error instanceof Error ? error.message : error
    );
    process.exit(1);
  }
}

// Run the health check
main().catch((error) => {
  console.error("❌ Unexpected error:", error);
  process.exit(1);
});
