import { getUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getUser();
  if (!user) return new Response("Unauthorized", { status: 401 });

  const { id } = await params;
  const payment = await prisma.payment.findUnique({
    where: { bookingId: Number(id) || 0 },
    include: { booking: true },
  });

  if (!payment || (user.role !== "ADMIN" && payment.booking.userId !== user.id)) {
    return new Response("Not found", { status: 404 });
  }

  return new Response(new Uint8Array(payment.slip), {
    headers: {
      "Content-Type": payment.mimeType,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}