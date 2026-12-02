import Link from "next/link";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const hours = Array.from({ length: 13 }, (_, i) => i + 9); // 09:00-22:00

export default async function SchedulePage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string }>;
}) {
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Bangkok" }).format(new Date());
  const date = (await searchParams).date || today;
  const at = (h: number) => new Date(`${date}T${String(h).padStart(2, "0")}:00:00+07:00`);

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
    <main className="mx-auto max-w-4xl p-8">
      <h1 className="text-2xl font-bold">ตารางสนาม</h1>

      <form className="my-4 flex gap-2">
        <input type="date" name="date" defaultValue={date} className="rounded border p-2" />
        <button className="rounded bg-green-600 px-4 text-white">ดูตาราง</button>
      </form>

      <table className="w-full border-collapse text-center">
        <thead>
          <tr>
            <th className="border p-2">เวลา</th>
            {courts.map((c) => (
              <th key={c.id} className="border p-2">{c.name}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {hours.map((h) => (
            <tr key={h}>
              <td className="border p-2">{h}:00-{h + 1}:00</td>
              {courts.map((c) => {
                const busy = c.bookings.some((b) => b.startAt < at(h + 1) && b.endAt > at(h));
                return (
                  <td key={c.id} className={`border p-2 ${busy ? "bg-red-100 text-red-700" : "bg-green-50 text-green-700"}`}>
                    {busy ? (
                      "ไม่ว่าง"
                    ) : (
                      <Link href={`/book?courtId=${c.id}&date=${date}&hour=${h}`} className="block underline">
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
    </main>
  );
}