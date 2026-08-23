import { sql } from "@/lib/db";

type RestaurantRow = { name: string; cuisine: string; area: string };

type StatsRow = { total: number; average: string | null };

type ReviewRow = { id: number; rating: number; comment: string; created_at: string | Date };

function toApiReview(row: ReviewRow) {
  return {
    id: row.id,
    rating: row.rating,
    comment: row.comment,
    createdAt: new Date(row.created_at).toISOString(),
  };
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const restaurantId = Number(id);

  if (!Number.isInteger(restaurantId)) {
    return Response.json({ error: "Restaurant not found." }, { status: 404 });
  }

  const restaurantRows = (await sql`
    SELECT name, cuisine, area FROM restaurants WHERE id = ${restaurantId}
  `) as RestaurantRow[];
  const restaurant = restaurantRows[0];

  if (!restaurant) {
    return Response.json({ error: "Restaurant not found." }, { status: 404 });
  }

  const statsRows = (await sql`
    SELECT
      COUNT(*)::int AS total,
      ROUND(AVG(rating)::numeric, 1) AS average
    FROM reviews
    WHERE restaurant_id = ${restaurantId}
  `) as StatsRow[];
  const stats = statsRows[0];

  const totalReviews = Number(stats.total);
  const averageRating = totalReviews > 0 ? Number(stats.average) : null;

  const latestRows = (await sql`
    SELECT id, rating, comment, created_at
    FROM reviews
    WHERE restaurant_id = ${restaurantId}
    ORDER BY created_at DESC
    LIMIT 1
  `) as ReviewRow[];
  const latest = latestRows[0] ?? null;

  let older: ReviewRow[] = [];
  if (latest) {
    older = (await sql`
      SELECT id, rating, comment, created_at
      FROM reviews
      WHERE restaurant_id = ${restaurantId} AND id <> ${latest.id}
      ORDER BY created_at DESC
    `) as ReviewRow[];
  }

  return Response.json({
    name: restaurant.name,
    cuisine: restaurant.cuisine,
    area: restaurant.area,
    averageRating,
    totalReviews,
    latestReview: latest ? toApiReview(latest) : null,
    reviews: older.map(toApiReview),
  });
}
