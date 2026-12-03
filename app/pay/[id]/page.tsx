import { redirect } from "next/navigation";
import ImageInput from "@/app/admin/courts/[id]/ImageInput";
import SaveButton from "@/app/admin/courts/[id]/SaveButton";
import { getUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function findBooking(id: number) {
  const user = await getUser();
  if (!user) redirect("/login");
  const booking = await prisma.booking.findFirst({
    where: { id, userId: user.id, status: "CONFIRMED", price: { gt: 0 } },
    include: { court: true },
  });
  if (!booking || !["UNPAID", "REJECTED"].includes(booking.paymentStatus)) redirect("/account");
  return booking;
}

async function uploadSlip(formData: FormData) {
  "use server";
  const booking = await findBooking(Number(formData.get("id")) || 0);
  const file = formData.get("image");
  const types = ["image/jpeg", "image/png", "image/webp"];

  if (!(file instanceof File) || !types.includes(file.type) || file.size === 0 || file.size > 2 * 1024 * 1024) {
    redirect(`/pay/${booking.id}?error=1`);
  }

  const slip = new Uint8Array(await file.arrayBuffer());
  await prisma.$transaction([
    prisma.payment.upsert({
      where: { bookingId: booking.id },
      update: { slip, mimeType: file.type },
      create: { bookingId: booking.id, slip, mimeType: file.type },
    }),
    prisma.booking.update({ where: { id: booking.id }, data: { paymentStatus: "PENDING" } }),
  ]);
  redirect("/account");
}

export default async function PayPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { error } = await searchParams;
  const booking = await findBooking(Number(id) || 0);

  return (
        <main className="mx-auto max-w-3xl px-6 py-10">
      <h1 className="title">ชำระเงิน</h1>

      <div className="grid overflow-hidden rounded-2xl border border-zinc-200 md:grid-cols-2">
        <section className="flex flex-col items-center justify-center bg-zinc-50 p-8 text-center">
          <p className="text-sm text-zinc-500">{booking.court.name}</p>
          <p className="mt-1 text-4xl font-semibold">{booking.price} บาท</p>
          <div className="mt-6 flex h-44 w-44 items-center justify-center rounded-xl border-2 border-dashed border-zinc-300 bg-white text-sm text-zinc-400">
            QR ตัวอย่าง
          </div>
          <p className="mt-3 text-xs text-zinc-400">เว็บสาธิต ไม่ต้องโอนเงินจริง</p>
        </section>

        <form action={uploadSlip} className="flex flex-col justify-center gap-4 p-8 text-sm">
          <input type="hidden" name="id" value={booking.id} />
          <p className="font-medium">แนบสลิปการโอน</p>
          {error && <p className="error">กรุณาแนบรูปสลิป (JPG, PNG, WEBP)</p>}
          <img id="preview" alt="" className="mx-auto max-h-56 rounded-lg" />
          <ImageInput />
          <SaveButton label="ส่งสลิป" pendingLabel="กำลังส่ง..." />
        </form>
      </div>
    </main>
  );
}