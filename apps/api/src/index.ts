import { createServer } from "node:http";
import { createApiApp } from "./app.js";

const yoga = createApiApp();
const server = createServer(yoga);

const port = Number(process.env.PORT ?? 4000);
server.listen(port, () => {
  console.log(`VerifyFlow API listening on http://localhost:${port}/graphql`);
});
