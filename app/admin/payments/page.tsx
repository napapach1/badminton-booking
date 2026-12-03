import Link from "next/link";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";
import Toast from "../Toast";

async function review(formData: FormData) {
  "use server";
  await requireAdmin();
  const result = formData.get("result") === "PAID" ? "PAID" : "REJECTED";

  await prisma.booking.updateMany({
    where: { id: Number(formData.get("id")), status: "CONFIRMED", paymentStatus: "PENDING" },
    data: { paymentStatus: result },
  });
  redirect("/admin/payments?saved=1");
}

export default async function PaymentsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  await requireAdmin();
  const { saved } = await searchParams;

  const bookings = await prisma.booking.findMany({
    where: { status: "CONFIRMED", paymentStatus: "PENDING" },
    include: { court: true, user: true },
    orderBy: { startAt: "asc" },
  });
  const format = new Intl.DateTimeFormat("th-TH", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Bangkok",
  });

  return (
    <main className="mx-auto max-w-4xl px-6 py-10">
      <Link href="/admin" className="text-sm text-zinc-500 hover:text-zinc-900">← กลับ</Link>
      <h1 className="title mt-3">ตรวจสลิป ({bookings.length})</h1>
      {saved && <Toast message="บันทึกผลการตรวจแล้ว" />}
      {bookings.length === 0 && <p className="text-sm text-zinc-500">ไม่มีสลิปรอตรวจ</p>}

      <div className="grid gap-5 sm:grid-cols-2">
        {bookings.map((b) => (
          <div key={b.id} className="rounded-xl border border-zinc-200 p-4 text-sm">
            <a href={`/slip/${b.id}`} target="_blank">
              <img src={`/slip/${b.id}`} alt="สลิป" className="h-64 w-full rounded-lg bg-zinc-50 object-contain" />
            </a>
            <p className="mt-3 font-medium">{b.court.name} · {format.format(b.startAt)}</p>
            <p className="text-zinc-500">{b.customerName} {b.user?.email}</p>
            <p className="mt-1">{b.price} บาท</p>

            <form action={review} className="mt-3 grid grid-cols-2 gap-2">
              <input type="hidden" name="id" value={b.id} />
              <button name="result" value="PAID" className="btn">อนุมัติ</button>
              <button name="result" value="REJECTED" className="rounded-lg border border-zinc-200 text-red-600 hover:border-red-600">
                ไม่ผ่าน
              </button>
            </form>
          </div>
        ))}
      </div>
    </main>
  );
}