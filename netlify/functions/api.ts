import serverless from "serverless-http";
import { createApiApp } from "../../server/app.ts";

// Netlify runs the Express API as one serverless function.
// netlify.toml rewrites /api/* to this function.
const handlerInner = serverless(createApiApp());

export const handler = async (event: any, context: any) => {
  // Depending on how Netlify rewrites the URL, the path can arrive as
  // /api/..., or /.netlify/functions/api/... . Normalize it to /api/... .
  let path: string = event.path || "/";
  path = path.replace(/^\/\.netlify\/functions\/api/, "");
  if (!path.startsWith("/api")) path = `/api${path === "/" ? "" : path}`;
  return handlerInner({ ...event, path }, context);
};
