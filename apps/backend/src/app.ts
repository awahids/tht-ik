import cors from "@elysiajs/cors";
import { Elysia } from "elysia";

import { env } from "./config/env";
import { foldersRoutes } from "./routes/v1/folders";
import { HttpError } from "./utils/errors";

const parsedOrigins =
  env.CORS_ORIGIN === "*"
    ? true
    : env.CORS_ORIGIN
        .split(",")
        .map((origin) => origin.trim())
        .filter((origin): origin is string => Boolean(origin))
        .map((origin) => {
          if (origin === "*") {
            return null;
          }

          try {
            return new URL(origin).host;
          } catch {
            return origin;
          }
        })
        .filter((origin): origin is string => Boolean(origin));

const allowedOrigins =
  parsedOrigins === true
    ? true
    : parsedOrigins.length > 0
      ? parsedOrigins
      : true;

export const app = new Elysia({
  prefix: "/api"
})
  .use(
    cors({
      origin: allowedOrigins === true || allowedOrigins.length ? allowedOrigins : true,
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization"],
      credentials: true
    })
  )
  .onError(({ code, error, set }) => {
    if (error instanceof HttpError) {
      set.status = error.status;
      return {
        error: {
          message: error.message,
          status: error.status
        }
      };
    }

    if (code === "NOT_FOUND") {
      set.status = 404;
      return {
        error: {
          message: "Route not found",
          status: 404
        }
      };
    }

    set.status = 500;
    return {
      error: {
        message: "Internal Server Error",
        status: 500
      }
    };
  })
  .group("/v1", (app) => app.use(foldersRoutes))
  .get("/health", () => ({ status: "ok" }));
