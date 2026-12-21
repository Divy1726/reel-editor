import { requestStop } from "./shutdown.mjs";

try {
  console.log("Stopping ReelForge and local AI...");
  const results = await Promise.all([
    requestStop("dev"),
    requestStop("preview"),
  ]);
  console.log(
    results.some(Boolean) ? "ReelForge stopped." : "ReelForge is already off.",
  );
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
