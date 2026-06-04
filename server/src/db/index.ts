import pg from "pg";

const { Pool } = pg;

const pool = new Pool({
  host: process.env.PGHOST || "10.60.132.5",
  port: parseInt(process.env.PGPORT || "5432"),
  database: process.env.PGDATABASE || "casebase",
  user: process.env.PGUSER || "postgres",
  password: process.env.PGPASSWORD || "postgres123",
  max: 20,
  idleTimeoutMillis: 60000,
  connectionTimeoutMillis: 10000,
});

pool.on("error", (err) => {
  console.error("Unexpected error on idle client", err);
});

export default pool;
