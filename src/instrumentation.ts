import { envIssues } from "@/lib/env";

/** Runs once when the server starts: fail loudly in the logs if configuration is missing. */
export function register() {
  const problems = envIssues();
  if (problems.length > 0) {
    console.error(
      `[env] ${problems.length} configuration problem(s):\n${problems.map((p) => `  - ${p.variable}: ${p.message}`).join("\n")}`,
    );
  }
}
