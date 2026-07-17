import next from "next";
import { createServer } from "node:http";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

const appDirectory = dirname(fileURLToPath(import.meta.url));
const app = next({ dev: false, dir: appDirectory });
const handle = app.getRequestHandler();

await app.prepare();

createServer((request, response) => handle(request, response)).listen(3010, "127.0.0.1", () => {
  console.log("Bahar Coffee Atlas ready at http://127.0.0.1:3010");
});
