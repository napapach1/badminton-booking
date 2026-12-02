import Link from "next/link";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const hours = Array.from({ length: 13 }, (_, i) => i + 9);

export default async function SchedulePage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string }>;
}) {
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Bangkok" }).format(new Date());
  const date = (await searchParams).date || today;
  const at = (h: number) => new Date(`${date}T${String(h).padStart(2, "0")}:00:00+07:00`);
  const now = new Date();

  const courts = await prisma.court.findMany({
    where: { isActive: true },
    orderBy: { id: "asc" },
    include: {
      bookings: {
        where: { status: "CONFIRMED", startAt: { lt: at(22) }, endAt: { gt: at(9) } },
      },
    },
  });

  return (
    <main className="mx-auto max-w-4xl px-6 py-16">
      <h1 className="title">ตารางสนาม</h1>
      <form className="mb-8 flex gap-2">
        <input type="date" name="date" defaultValue={date} className="field max-w-48" />
        <button className="btn">ดูตาราง</button>
      </form>

      <div className="overflow-x-auto">
        <table className="w-full text-center text-sm">
          <thead>
            <tr className="border-b border-zinc-200 text-zinc-400">
              <th className="py-3 text-left font-normal">เวลา</th>
              {courts.map((c) => (
                <th key={c.id} className="px-2 py-3 font-normal">{c.name}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {hours.map((h) => (
              <tr key={h} className="border-b border-zinc-100">
                <td className="whitespace-nowrap py-2 text-left">{h}:00–{h + 1}:00</td>
                {courts.map((c) => {
                  const busy = c.bookings.some((b) => b.startAt < at(h + 1) && b.endAt > at(h));
                  return (
                    <td key={c.id} className="px-1 py-2">
                      {busy ? (
                        <span className="block rounded-md bg-zinc-100 py-2 text-zinc-400">ไม่ว่าง</span>
                      ) : at(h) <= now ? (
                        <span className="block py-2 text-zinc-300">–</span>
                      ) : (
                        <Link
                          href={`/book?courtId=${c.id}&date=${date}&hour=${h}`}
                          className="block rounded-md border border-zinc-200 py-2 hover:bg-zinc-900 hover:text-white"
                        >
                          ว่าง
                        </Link>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}