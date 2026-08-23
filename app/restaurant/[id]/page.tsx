"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

type Review = {
  id: number;
  rating: number;
  comment: string;
  createdAt: string;
};

type RestaurantPageData = {
  name: string;
  cuisine: string;
  area: string;
  averageRating: number | null;
  totalReviews: number;
  latestReview: Review | null;
  reviews: Review[];
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function Stars({ count }: { count: number }) {
  return (
    <span className="tracking-wider text-[#B45309]">{"★".repeat(count)}</span>
  );
}

export default function RestaurantPage() {
  const params = useParams<{ id: string }>();

  const [data, setData] = useState<RestaurantPageData | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/restaurants/${params.id}`)
      .then(async (res) => {
        if (!res.ok) throw new Error("not found");
        const json: RestaurantPageData = await res.json();
        if (!cancelled) setData(json);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [params.id]);

  if (failed) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#FAF9F7] px-6 text-[#1C1917]">
        <p className="text-sm text-stone-500">Restaurant not found.</p>
      </main>
    );
  }

  if (data === null) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#FAF9F7] px-6 text-[#1C1917]">
        <p className="text-sm text-stone-400">Loading…</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#FAF9F7] text-[#1C1917]">
      <div className="mx-auto w-full max-w-[560px] px-6 py-14">
        <header>
          <h1 className="text-3xl font-semibold tracking-tight">{data.name}</h1>
          <p className="mt-1 text-sm text-stone-500">
            {data.cuisine} · {data.area}
          </p>
        </header>

        <section className="mt-12 flex items-baseline gap-4">
          <span className="text-8xl font-semibold leading-none tracking-tight">
            {data.averageRating ?? "—"}
          </span>
          <span className="text-sm text-stone-500">
            {data.totalReviews} {data.totalReviews === 1 ? "review" : "reviews"}
          </span>
        </section>

        {data.totalReviews === 0 ? (
          <section className="mt-14 rounded-xl border border-dashed border-stone-300 p-8 text-center">
            <p className="font-medium">No reviews yet</p>
            <p className="mt-1 text-sm text-stone-500">
              Be the first to tell people what you thought.
            </p>
          </section>
        ) : (
          <>
            {data.latestReview && (
              <section className="mt-12 rounded-xl border border-stone-200 bg-white p-6">
                <p className="text-xs font-medium uppercase tracking-widest text-[#B45309]">
                  Latest review
                </p>
                <div className="mt-4 flex items-center gap-3">
                  <Stars count={data.latestReview.rating} />
                  <span className="text-xs text-stone-400">
                    {formatDate(data.latestReview.createdAt)}
                  </span>
                </div>
                <p className="mt-3 leading-relaxed">
                  {data.latestReview.comment}
                </p>
              </section>
            )}

            {data.reviews.length > 0 && (
              <section className="mt-10">
                <h2 className="text-sm font-medium text-stone-500">
                  Earlier reviews
                </h2>
                <ul className="mt-2 divide-y divide-stone-200">
                  {data.reviews.map((review) => (
                    <li key={review.id} className="py-5">
                      <div className="flex items-center gap-3">
                        <Stars count={review.rating} />
                        <span className="text-xs text-stone-400">
                          {formatDate(review.createdAt)}
                        </span>
                      </div>
                      <p className="mt-2 leading-relaxed text-stone-700">
                        {review.comment}
                      </p>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </>
        )}

        <footer className="mt-14 border-t border-stone-200 pt-8">
          <Link
            href={`/review/${params.id}`}
            className="inline-flex h-12 items-center justify-center rounded-lg bg-[#B45309] px-6 text-sm font-medium text-white transition-colors hover:bg-[#92400E]"
          >
            Write a review
          </Link>
        </footer>
      </div>
    </main>
  );
}
