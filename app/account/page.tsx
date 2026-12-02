import Link from "next/link";
import { redirect } from "next/navigation";
import { destroySession, getUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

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

  // ยกเลิกได้เฉพาะของตัวเอง และล่วงหน้าเกิน 2 ชั่วโมง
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
    <main className="mx-auto max-w-md p-8">
      <h1 className="text-2xl font-bold">สวัสดี {user.name}</h1>
      <Link href="/schedule" className="my-3 block underline">จองสนาม</Link>

      <h2 className="mb-2 font-semibold">การจองของฉัน</h2>
      {bookings.length === 0 && <p>ยังไม่มีการจอง</p>}
      {bookings.map((b) => (
        <div key={b.id} className="mb-3 rounded border p-3">
          <p>{b.court.name}: {format.format(b.startAt)}</p>
          {b.status === "CANCELLED" ? (
            <p className="text-red-600">ยกเลิกแล้ว</p>
          ) : b.startAt > limit() ? (
            <form action={cancelBooking}>
              <input type="hidden" name="id" value={b.id} />
              <button className="text-red-600 underline">ยกเลิกการจอง</button>
            </form>
          ) : (
            <p className="text-gray-500">เลยกำหนดยกเลิกแล้ว</p>
          )}
        </div>
      ))}

      <form action={logout}>
        <button className="mt-4 rounded border px-4 py-2">ออกจากระบบ</button>
      </form>
    </main>
  );
}