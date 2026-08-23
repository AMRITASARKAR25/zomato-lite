import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { Client } from "@neondatabase/serverless";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const schemaSql = readFileSync(join(root, "db", "schema.sql"), "utf8");
const seedSql = readFileSync(join(root, "db", "seed.sql"), "utf8");

const client = new Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
console.log("Connected to Neon.");

try {
  await client.query(schemaSql);
  console.log("Schema applied: tables created.");
} catch (err) {
  if (err.code === "42P07") {
    console.log("Tables already exist - keeping them, moving on.");
  } else {
    throw err;
  }
}

await client.query(seedSql);
console.log("Seed applied: 1 restaurant, 3 reviews.");

const { rows: restaurants } = await client.query("SELECT * FROM restaurants ORDER BY id");
const { rows: reviews } = await client.query(
  "SELECT id, restaurant_id, rating, comment, created_at FROM reviews ORDER BY id"
);

console.log("\nRestaurants:");
console.table(restaurants);
console.log("Reviews:");
console.table(
  reviews.map((r) => ({
    id: r.id,
    restaurant_id: r.restaurant_id,
    rating: r.rating,
    comment: r.comment,
    created_at: new Date(r.created_at).toLocaleString(),
  }))
);

await client.end();
