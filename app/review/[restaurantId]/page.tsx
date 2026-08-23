"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

export default function WriteReviewPage() {
  const params = useParams<{ restaurantId: string }>();
  const restaurantId = Number(params.restaurantId);
  const router = useRouter();

  const [name, setName] = useState<string | null>(null);
  const [missing, setMissing] = useState(false);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [serverError, setServerError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/restaurants/${params.restaurantId}`)
      .then(async (res) => {
        if (!res.ok) throw new Error("not found");
        const json = await res.json();
        if (!cancelled) setName(json.name);
      })
      .catch(() => {
        if (!cancelled) setMissing(true);
      });
    return () => {
      cancelled = true;
    };
  }, [params.restaurantId]);

  const canSubmit = rating >= 1 && comment.trim().length > 0 && !saving;

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setServerError(null);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ restaurantId, rating, comment }),
      });
      if (res.ok) {
        router.push(`/restaurant/${restaurantId}`);
        return;
      }
      const data = await res.json().catch(() => null);
      setServerError(data?.error ?? "Something went wrong.");
    } catch {
      setServerError("Could not reach the server.");
    } finally {
      setSaving(false);
    }
  }

  if (missing) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#FAF9F7] px-6 text-[#1C1917]">
        <p className="text-sm text-stone-500">Restaurant not found.</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#FAF9F7] text-[#1C1917]">
      <div className="mx-auto w-full max-w-[560px] px-6 py-14">
        <header>
          <p className="text-xs font-medium uppercase tracking-widest text-stone-400">
            Write a review
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">
            {name ?? "…"}
          </h1>
        </header>

        <form onSubmit={handleSubmit} className="mt-10">
          <fieldset>
            <legend className="text-sm font-medium">Your rating</legend>
            <div className="mt-3 flex gap-2">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  aria-label={`${n} ${n === 1 ? "star" : "stars"}`}
                  aria-pressed={rating === n}
                  onClick={() => setRating(n)}
                  className={`h-12 w-12 rounded-lg border text-xl transition-colors ${
                    n <= rating
                      ? "border-[#B45309] bg-[#B45309] text-white"
                      : "border-stone-200 bg-white text-stone-300 hover:border-stone-300 hover:text-stone-400"
                  }`}
                >
                  ★
                </button>
              ))}
            </div>
            <p className="mt-2 h-5 text-sm text-stone-500">
              {rating > 0 ? `${rating} out of 5` : ""}
            </p>
          </fieldset>

          <fieldset className="mt-6">
            <label htmlFor="comment" className="text-sm font-medium">
              Your review
            </label>
            <textarea
              id="comment"
              rows={4}
              value={comment}
              onChange={(event) => setComment(event.target.value)}
              placeholder="What did you order? How was it?"
              className="mt-3 w-full resize-none rounded-lg border border-stone-200 bg-white px-4 py-3 text-base leading-relaxed outline-none transition-colors placeholder:text-stone-400 focus:border-[#B45309]"
            />
          </fieldset>

          {serverError && (
            <p className="mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm leading-relaxed text-red-800">
              {serverError}
            </p>
          )}

          <button
            type="submit"
            disabled={!canSubmit}
            className="mt-8 inline-flex h-12 w-full items-center justify-center rounded-lg bg-[#1C1917] text-sm font-medium text-white transition-colors hover:bg-black disabled:cursor-not-allowed disabled:bg-stone-200 disabled:text-stone-400"
          >
            {saving ? "Saving…" : "Submit"}
          </button>
        </form>
      </div>
    </main>
  );
}
