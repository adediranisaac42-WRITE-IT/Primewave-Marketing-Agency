import Link from "next/link";
import { BadgeCheck, Star } from "lucide-react";
import { requireAdmin, fmtDate } from "@/lib/admin";
import { deleteReview, setReviewPublished, setReviewVerified, setReviewWebsite } from "@/app/admin/review-actions";
import { PageTitle, Empty, Card } from "@/components/admin/ui";

type Search = { searchParams: Promise<{ published?: string; hidden?: string; deleted?: string; verified?: string; unverified?: string; saved?: string; error?: string }> };

type Row = {
  id: string; quote: string; name: string; role: string | null; source: string | null;
  rating: number | null; consent_on_file: boolean; is_published: boolean; is_verified: boolean; website: string | null; created_at: string;
};

export default async function ReviewsAdminPage({ searchParams }: Search) {
  const { supabase } = await requireAdmin();
  const sp = await searchParams;
  const { data } = await supabase
    .from("testimonials")
    .select("id,quote,name,role,source,rating,consent_on_file,is_published,is_verified,website,created_at")
    .order("is_published", { ascending: true })
    .order("created_at", { ascending: false });
  const rows = (data ?? []) as Row[];
  const pending = rows.filter((r) => !r.is_published).length;

  return (
    <>
      <PageTitle
        title="Reviews"
        sub={`Client reviews left on your website. ${pending ? `${pending} waiting for approval.` : "Nothing waiting for approval."}`}
      >
        <Link href="/review" target="_blank" className="text-sm font-semibold text-accent hover:underline">Open the review form ↗</Link>
      </PageTitle>

      <p className="mb-6 rounded-lg border border-line bg-surface px-4 py-3 text-sm text-muted">
        Send clients this link to leave a review: <span className="font-semibold text-white">primewavemarketing.agency/review</span>. New reviews stay hidden until you approve them here. Only tick <span className="font-semibold text-white">Verified client</span> for people you&apos;ve actually worked with, e.g. matched to a Fiverr order or invoice.
      </p>

      {sp.published && <p className="mb-6 rounded-lg bg-emerald-100 px-4 py-3 text-sm font-medium text-emerald-800">Review approved. It shows on the homepage within a minute.</p>}
      {sp.hidden && <p className="mb-6 rounded-lg bg-emerald-100 px-4 py-3 text-sm font-medium text-emerald-800">Review hidden from the website.</p>}
      {sp.verified && <p className="mb-6 rounded-lg bg-emerald-100 px-4 py-3 text-sm font-medium text-emerald-800">Marked as a verified client.</p>}
      {sp.unverified && <p className="mb-6 rounded-lg bg-emerald-100 px-4 py-3 text-sm font-medium text-emerald-800">Verified badge removed.</p>}
      {sp.saved && <p className="mb-6 rounded-lg bg-emerald-100 px-4 py-3 text-sm font-medium text-emerald-800">Website link saved.</p>}
      {sp.error === "website" && <p className="mb-6 rounded-lg bg-red-100 px-4 py-3 text-sm font-medium text-red-800">That website address doesn&apos;t look right. Try something like clientstore.com.</p>}
      {sp.deleted && <p className="mb-6 rounded-lg bg-emerald-100 px-4 py-3 text-sm font-medium text-emerald-800">Review deleted.</p>}
      {sp.error === "confirm" && <p className="mb-6 rounded-lg bg-red-100 px-4 py-3 text-sm font-medium text-red-800">Type DELETE to confirm deleting a review.</p>}
      {sp.error === "consent" && <p className="mb-6 rounded-lg bg-red-100 px-4 py-3 text-sm font-medium text-red-800">That review can&apos;t be published because the client didn&apos;t give permission.</p>}

      {rows.length ? (
        <div className="grid gap-4">
          {rows.map((r) => (
            <Card key={r.id}>
              <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className={r.is_published ? "rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-700" : "rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-800"}>
                      {r.is_published ? "Published" : "Waiting for approval"}
                    </span>
                    {r.rating ? (
                      <span className="flex gap-0.5" aria-label={`${r.rating} out of 5 stars`}>
                        {Array.from({ length: 5 }).map((_, k) => <Star key={k} className={k < (r.rating ?? 0) ? "h-4 w-4 fill-amber-400 text-amber-400" : "h-4 w-4 text-white/20"} />)}
                      </span>
                    ) : null}
                    {r.is_verified && <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-700"><BadgeCheck className="h-3.5 w-3.5" />Verified client</span>}
                    <span className="text-xs text-muted">{fmtDate(r.created_at)}{r.source ? ` · via ${r.source}` : ""}</span>
                  </div>
                  <p className="mt-4 whitespace-pre-wrap text-white">“{r.quote}”</p>
                  <p className="mt-3 text-sm font-semibold text-white">{r.name}{r.role && <span className="font-normal text-muted"> · {r.role}</span>}</p>
                  <form action={setReviewWebsite} className="mt-3 flex max-w-md items-center gap-2">
                    <input type="hidden" name="id" value={r.id} />
                    <input name="website" defaultValue={r.website ?? ""} placeholder="Client website (optional)" aria-label="Client website"
                      className="w-full rounded-md border border-line bg-surface px-2.5 py-1.5 text-xs text-white" />
                    <button className="shrink-0 rounded-md border border-line px-2.5 py-1.5 text-xs font-semibold text-white hover:border-accent">Save link</button>
                  </form>
                  {!r.consent_on_file && <p className="mt-2 text-xs text-red-400">No permission to publish on file.</p>}
                </div>
                <div className="flex shrink-0 flex-wrap items-center gap-3 text-sm font-semibold">
                  <form action={setReviewPublished}>
                    <input type="hidden" name="id" value={r.id} />
                    <input type="hidden" name="publish" value={r.is_published ? "0" : "1"} />
                    <button
                      disabled={!r.is_published && !r.consent_on_file}
                      className={r.is_published ? "rounded-lg border border-line px-4 py-2 text-white hover:border-accent" : "rounded-lg bg-cta px-4 py-2 text-white hover:bg-cta-600 disabled:opacity-50"}
                    >
                      {r.is_published ? "Hide" : "Approve & publish"}
                    </button>
                  </form>
                  <form action={setReviewVerified}>
                    <input type="hidden" name="id" value={r.id} />
                    <input type="hidden" name="verified" value={r.is_verified ? "0" : "1"} />
                    <button className="rounded-lg border border-line px-4 py-2 text-white hover:border-emerald-400">
                      {r.is_verified ? "Remove verified" : "Mark verified client"}
                    </button>
                  </form>
                  <details className="relative">
                    <summary className="cursor-pointer list-none text-red-400 hover:text-red-300">Delete</summary>
                    <form action={deleteReview} className="absolute right-0 z-10 mt-2 flex w-56 flex-col gap-2 rounded-lg border border-line bg-deep p-3 shadow-card">
                      <input type="hidden" name="id" value={r.id} />
                      <label className="text-[11px] font-normal text-muted">Type DELETE to confirm</label>
                      <input name="confirm" autoComplete="off" className="rounded-md border border-line bg-surface px-2 py-1 text-xs text-white" />
                      <button className="rounded-md bg-red-600 px-2 py-1 text-xs font-semibold text-white">Delete review</button>
                    </form>
                  </details>
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Empty>No reviews yet. Share primewavemarketing.agency/review with a client to get your first one.</Empty>
      )}
    </>
  );
}
