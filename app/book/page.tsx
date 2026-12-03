import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { courtImage } from "@/lib/court-image";
import { PRICE_PER_HOUR } from "@/lib/price";

async function createBooking(formData: FormData) {
  "use server";
  const user = await getUser();
  if (!user) redirect("/login");

  const courtId = Number(formData.get("courtId"));
  const date = String(formData.get("date"));
  const hour = Number(formData.get("hour"));
  const back = `/book?courtId=${courtId}&date=${encodeURIComponent(date)}&hour=${hour}`;

  const startAt = new Date(`${date}T${String(hour).padStart(2, "0")}:00:00+07:00`);
  const endAt = new Date(startAt.getTime() + 60 * 60 * 1000);
  const court = Number.isInteger(courtId)
    ? await prisma.court.findFirst({ where: { id: courtId, isActive: true } })
    : null;

  if (!court || !Number.isInteger(hour) || hour < 9 || hour > 21 || !(startAt > new Date())) {
    redirect(`${back}&error=invalid`);
  }

  const overlap = {
    courtId,
    status: "CONFIRMED",
    startAt: { lt: endAt },
    endAt: { gt: startAt },
  };
  if (await prisma.booking.findFirst({ where: overlap })) redirect(`${back}&error=taken`);

    let bookingId: number;
  try {
    const booking = await prisma.booking.create({
      data: { courtId, userId: user.id, customerName: user.name, startAt, endAt, price: PRICE_PER_HOUR },
    });
    bookingId = booking.id;
  } catch (e) {
    if (await prisma.booking.findFirst({ where: overlap })) redirect(`${back}&error=taken`);
    throw e;
  }

  redirect(`/pay/${bookingId}`);
}

export default async function BookPage({
  searchParams,
}: {
  searchParams: Promise<{ courtId?: string; date?: string; hour?: string; error?: string }>;
}) {
  const user = await getUser();
  if (!user) redirect("/login");

  const { courtId, date, hour, error } = await searchParams;
  const court = await prisma.court.findUnique({ where: { id: Number(courtId) || 0 } });

  return (
    <main className="mx-auto w-full max-w-4xl px-6 py-6">
      <img
        src={courtImage(court?.id)}
        alt="สนามแบดมินตัน"
        className="h-[70vh] w-full rounded-2xl object-cover"
      />

      <div className="mx-auto max-w-sm py-8">
        <h1 className="title">ยืนยันการจอง</h1>
        <div className="mb-6 space-y-1 border-y border-zinc-100 py-4 text-sm">
          <p>สนาม: {court?.name}</p>
          <p>วันที่: {date}</p>
          <p>เวลา: {hour}:00 (1 ชั่วโมง)</p>
          <p>ผู้จอง: {user.name}</p>
                    <p>ราคา: {PRICE_PER_HOUR} บาท</p>
        </div>
        {error && (
          <p className="error">
            {error === "taken" ? "ช่วงเวลานี้ถูกจองแล้ว" : "ข้อมูลไม่ถูกต้อง หรือเลยเวลาแล้ว"}
          </p>
        )}
        <form action={createBooking}>
          <input type="hidden" name="courtId" value={courtId ?? ""} />
          <input type="hidden" name="date" value={date ?? ""} />
          <input type="hidden" name="hour" value={hour ?? ""} />
          <button className="btn w-full">ยืนยันการจอง</button>
        </form>
      </div>
    </main>
  );
}