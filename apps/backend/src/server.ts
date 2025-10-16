import { env } from "./config/env";
import { prisma } from "./config/prisma";
import { app } from "./app";

const start = async () => {
  await prisma.$connect();

  const server = app.listen(env.PORT, () => {
    console.log(`API listening on http://localhost:${env.PORT}/api/health`);
  });

  const shutdown = async (signal: NodeJS.Signals) => {
    console.log(`Received ${signal}. Closing server...`);
    await prisma.$disconnect();
    await server.stop();
    process.exit(0);
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
};

start().catch(async (error) => {
  console.error("Failed to start server", error);
  await prisma.$disconnect();
  process.exit(1);
});
