import { prisma } from "@/lib/prisma";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const image = await prisma.courtImage.findUnique({ where: { courtId: Number(id) || 0 } });

  // ยังไม่มีรูป ใช้รูปเริ่มต้น public/court.jpg
  if (!image) return Response.redirect(new URL("/court.jpg", request.url));

  return new Response(new Uint8Array(image.data), {
    headers: {
      "Content-Type": image.mimeType,
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}