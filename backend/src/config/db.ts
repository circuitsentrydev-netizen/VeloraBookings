import { neon } from "@neondatabase/serverless";

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error("DATABASE_URL is required. Configure it in the backend environment.");
}

const sql = neon(databaseUrl);
export default sql;
