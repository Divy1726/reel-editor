import { createHash } from "node:crypto";
import { realpathSync } from "node:fs";
import { createServer, createConnection } from "node:net";
import { homedir } from "node:os";
import { setTimeout as wait } from "node:timers/promises";

// Only local IPC. A port number or a process name is never a shutdown target.
function pipeName(kind) {
  const key = createHash("sha256")
    .update(
      [homedir(), realpathSync.native(process.cwd()), kind]
        .join("\n")
        .toLowerCase(),
    )
    .digest("hex");
  return "\\\\.\\pipe\\reelforge-" + key;
}

export function installStop(server, engine, kind) {
  if (process.platform !== "win32" || !server.httpServer) return;
  const http = server.httpServer;
  let closing;
  async function shutdown() {
    // Notify just this editor's tabs. Allow a pending IndexedDB save to finish.
    server.ws?.send("reelforge:stop");
    await Promise.all([engine.close(), wait(400)]);
    const closed = server.close();
    http.closeAllConnections?.();
    await closed;
  }
  const control = createServer((socket) => {
    socket.on("error", () => {});
    socket.setTimeout(12000, () => socket.destroy());
    socket.once("data", (data) => {
      if (data.toString() !== "stop\n") return socket.destroy();
      closing ??= shutdown();
      closing.then(
        () => socket.end("stopped\n"),
        (err) => {
          console.error("Could not close ReelForge", err);
          socket.end("error\n");
        },
      );
    });
  });
  control.on("error", (err) =>
    console.warn("ReelForge stop control unavailable:", err.message),
  );
  http.once("listening", () => control.listen(pipeName(kind)));
  http.once("close", () => {
    if (control.listening) control.close();
  });
}

export function requestStop(kind) {
  return new Promise((resolve, reject) => {
    let connected = false,
      reply = "";
    const client = createConnection(pipeName(kind), () => {
      connected = true;
      client.write("stop\n");
    });
    client.setTimeout(15000, () =>
      client.destroy(Error("Timed out waiting for ReelForge.")),
    );
    client.setEncoding("utf8").on("data", (chunk) => {
      reply += chunk;
    });
    client.once("end", () => {
      if (reply === "stopped\n") resolve(true);
      else reject(Error("ReelForge could not confirm shutdown."));
    });
    client.once("error", (err) => {
      if (!connected && err.code === "ENOENT") resolve(false);
      else reject(err);
    });
  });
}
