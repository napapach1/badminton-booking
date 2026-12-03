import Link from "next/link";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";
import { courtImage } from "@/lib/court-image";
import Toast from "./Toast";

async function cancelBooking(formData: FormData) {
  "use server";
  await requireAdmin();
  await prisma.booking.updateMany({
    where: { id: Number(formData.get("id")), status: "CONFIRMED" },
    data: { status: "CANCELLED" },
  });
  redirect("/admin");
}

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  await requireAdmin();
  const { saved } = await searchParams;

  const courts = await prisma.court.findMany({ orderBy: { id: "asc" } });
  const bookings = await prisma.booking.findMany({
    where: { status: "CONFIRMED", endAt: { gt: new Date() } },
    include: { court: true, user: true },
    orderBy: { startAt: "asc" },
  });
  const format = new Intl.DateTimeFormat("th-TH", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Bangkok",
  });

  return (
    <main className="mx-auto max-w-4xl px-6 py-16">
      <h1 className="title">จัดการสนาม</h1>
            <Link href="/admin/payments" className="btn mb-6 inline-block">ตรวจสลิป</Link>
            {saved && <Toast message="บันทึกเรียบร้อยแล้ว" />}

            <div className="grid gap-5 sm:grid-cols-2">
        {courts.map((c) => (
          <Link
            key={c.id}
            href={`/admin/courts/${c.id}`}
            className="rounded-xl border border-zinc-200 p-3 text-sm transition hover:border-zinc-900"
          >
            <img src={courtImage(c.id)} alt={c.name} className="aspect-video w-full rounded-lg object-cover" />
            <p className="mt-3 font-medium">{c.name}</p>
            <p className="text-zinc-500">{c.isActive ? "เปิดให้จอง" : "ปิดปรับปรุง"}</p>
          </Link>
        ))}
      </div>

      <h2 className="mt-10 mb-2 text-sm text-zinc-400">การจองที่ยังไม่จบ ({bookings.length})</h2>
      {bookings.length === 0 && <p className="text-sm">ยังไม่มีการจอง</p>}
      {bookings.map((b) => (
        <div key={b.id} className="flex items-center justify-between gap-3 border-b border-zinc-100 py-3 text-sm">
          <div>
            <p className="font-medium">{b.court.name} · {format.format(b.startAt)}</p>
            <p className="text-zinc-500">{b.customerName} {b.user?.email}</p>
          </div>
          <form action={cancelBooking}>
            <input type="hidden" name="id" value={b.id} />
            <button className="text-red-600 hover:underline">ยกเลิก</button>
          </form>
        </div>
      ))}
    </main>
  );
}