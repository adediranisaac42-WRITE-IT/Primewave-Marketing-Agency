import { requireAdmin } from "@/lib/admin";
import { Card, PageTitle, Table, td } from "@/components/admin/ui";

const LA = "America/Los_Angeles";
const dayKey = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: LA });

export default async function VisitsPage() {
  const { supabase } = await requireAdmin();
  const since = new Date(Date.now() - 6 * 864e5);
  const { data } = await supabase
    .from("page_visits")
    .select("day, visitor_id, path")
    .gte("day", dayKey(since))
    .limit(50000);
  const rows = data ?? [];

  const today = dayKey(new Date());
  const todayRows = rows.filter((r) => r.day === today);
  const todayUnique = new Set(todayRows.map((r) => r.visitor_id)).size;

  const days: { day: string; unique: number; views: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const day = dayKey(new Date(Date.now() - i * 864e5));
    const dayRows = rows.filter((r) => r.day === day);
    days.push({ day, unique: new Set(dayRows.map((r) => r.visitor_id)).size, views: dayRows.length });
  }

  const topPages = Object.entries(todayRows.reduce<Record<string, number>>((a, r) => ((a[r.path] = (a[r.path] ?? 0) + 1), a), {}))
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10);

  return (
    <>
      <PageTitle title="Website visits" sub={`Today (Pacific time): ${today}`} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <p className="text-sm text-slate-muted">Unique visitors today</p>
          <p className="mt-2 text-4xl font-bold text-navy">{todayUnique}</p>
        </Card>
        <Card>
          <p className="text-sm text-slate-muted">Page views today</p>
          <p className="mt-2 text-4xl font-bold text-navy">{todayRows.length}</p>
        </Card>
      </div>
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="mb-4 font-semibold text-navy">Last 7 days</h2>
          <Table head={["Day", "Unique visitors", "Page views"]}>
            {days.map((d) => (
              <tr key={d.day} className="border-t border-slate-line">
                <td className={td}>{d.day}</td>
                <td className={td}>{d.unique}</td>
                <td className={td}>{d.views}</td>
              </tr>
            ))}
          </Table>
        </Card>
        <Card>
          <h2 className="mb-4 font-semibold text-navy">Top pages today</h2>
          {topPages.length === 0 ? (
            <p className="text-slate-muted">No visits yet today.</p>
          ) : (
            <Table head={["Page", "Views"]}>
              {topPages.map(([path, n]) => (
                <tr key={path} className="border-t border-slate-line">
                  <td className={td}>{path}</td>
                  <td className={td}>{n}</td>
                </tr>
              ))}
            </Table>
          )}
        </Card>
      </div>
    </>
  );
}
