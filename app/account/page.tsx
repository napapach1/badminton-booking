import Link from "next/link";
import { redirect } from "next/navigation";
import { destroySession, getUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import LogoutButton from "./LogoutButton";

const limit = () => new Date(Date.now() + 2 * 60 * 60 * 1000);

async function logout() {
  "use server";
  await destroySession();
  redirect("/login");
}

async function cancelBooking(formData: FormData) {
  "use server";
  const user = await getUser();
  if (!user) redirect("/login");

  await prisma.booking.updateMany({
    where: {
      id: Number(formData.get("id")),
      userId: user.id,
      status: "CONFIRMED",
      startAt: { gt: limit() },
    },
    data: { status: "CANCELLED" },
  });
  redirect("/account");
}

export default async function AccountPage() {
  const user = await getUser();
  if (!user) redirect("/login");

  const bookings = await prisma.booking.findMany({
    where: { userId: user.id },
    include: { court: true },
    orderBy: { startAt: "desc" },
  });
  const format = new Intl.DateTimeFormat("th-TH", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Bangkok",
  });

  return (
    <main className="page">
      <h1 className="title">สวัสดี {user.name}</h1>
      <Link href="/schedule" className="btn inline-block">จองสนาม</Link>

      <h2 className="mt-10 mb-2 text-sm text-zinc-400">การจองของฉัน</h2>
      {bookings.length === 0 && <p className="text-sm">ยังไม่มีการจอง</p>}
      {bookings.map((b) => (
        <div key={b.id} className="flex items-center justify-between gap-3 border-b border-zinc-100 py-4 text-sm">
          <div>
            <p className="font-medium">{b.court.name}</p>
            <p className="text-zinc-500">{format.format(b.startAt)}</p>
                        {b.status === "CONFIRMED" && b.price > 0 && (
              b.paymentStatus === "PAID" ? (
                <p className="text-green-600">ชำระแล้ว</p>
              ) : b.paymentStatus === "PENDING" ? (
                <p className="text-amber-600">รอตรวจสลิป</p>
              ) : (
                <Link href={`/pay/${b.id}`} className="underline">
                  {b.paymentStatus === "REJECTED" ? "สลิปไม่ผ่าน ส่งใหม่" : "จ่ายเงิน"}
                </Link>
              )
            )}
          </div>
          {b.status === "CANCELLED" ? (
            <span className="text-zinc-400">ยกเลิกแล้ว</span>
          ) : b.startAt > limit() ? (
            <form action={cancelBooking}>
              <input type="hidden" name="id" value={b.id} />
              <button className="text-red-600 hover:underline">ยกเลิก</button>
            </form>
          ) : (
            <span className="text-zinc-400">เลยกำหนดยกเลิก</span>
          )}
        </div>
      ))}

            <LogoutButton action={logout} />
    </main>
  );
}