import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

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

  try {
    await prisma.booking.create({
      data: { courtId, userId: user.id, customerName: user.name, startAt, endAt },
    });
  } catch (e) {
    // มีคนจองตัดหน้า ฐานข้อมูลจะไม่ยอมให้บันทึก
    if (await prisma.booking.findFirst({ where: overlap })) redirect(`${back}&error=taken`);
    throw e;
  }

  redirect("/account");
}

export default async function BookPage({
  searchParams,
}: {
  searchParams: Promise<{ courtId?: string; date?: string; hour?: string; error?: string }>;
}) {
  const user = await getUser();
  if (!user) redirect("/login");

  const { courtId, date, hour, error } = await searchParams;

  return (
    <main className="mx-auto max-w-md p-8">
      <h1 className="text-2xl font-bold">ยืนยันการจอง</h1>
      <p className="my-3">คอร์ตหมายเลข {courtId} วันที่ {date} เวลา {hour}:00 (1 ชั่วโมง)</p>
      <p className="mb-3">ผู้จอง: {user.name}</p>
      {error && (
        <p className="mb-3 text-red-600">
          {error === "taken" ? "ช่วงเวลานี้ถูกจองแล้ว" : "ข้อมูลไม่ถูกต้อง หรือเลยเวลาแล้ว"}
        </p>
      )}
      <form action={createBooking} className="flex flex-col gap-3">
        <input type="hidden" name="courtId" value={courtId ?? ""} />
        <input type="hidden" name="date" value={date ?? ""} />
        <input type="hidden" name="hour" value={hour ?? ""} />
        <button className="rounded bg-green-600 p-2 text-white">ยืนยันการจอง</button>
      </form>
    </main>
  );
}