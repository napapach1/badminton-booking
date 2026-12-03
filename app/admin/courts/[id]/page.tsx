import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";
import ImageInput from "./ImageInput";
import { courtImage } from "@/lib/court-image";
import SaveButton from "./SaveButton";

async function saveCourt(formData: FormData) {
  "use server";
  await requireAdmin();
  const id = Number(formData.get("id"));
  const name = String(formData.get("name") ?? "").trim();
  const isActive = formData.get("isActive") === "true";
  const file = formData.get("image");
  const back = `/admin/courts/${id}`;

  const duplicate = await prisma.court.findFirst({ where: { name, NOT: { id } } });
  if (!name || duplicate) redirect(`${back}?error=name`);

  // เลือกรูปใหม่หรือไม่ก็ได้
  if (file instanceof File && file.size > 0) {
    const types = ["image/jpeg", "image/png", "image/webp"];
    if (!types.includes(file.type) || file.size > 2 * 1024 * 1024) redirect(`${back}?error=image`);

    const data = new Uint8Array(await file.arrayBuffer());
    await prisma.courtImage.upsert({
      where: { courtId: id },
      update: { data, mimeType: file.type },
      create: { courtId: id, data, mimeType: file.type },
    });
  }

  await prisma.court.update({ where: { id }, data: { name, isActive } });
    redirect("/admin?saved=1");
}

export default async function EditCourtPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const { error } = await searchParams;
  const court = await prisma.court.findUnique({ where: { id: Number(id) || 0 } });
  if (!court) notFound();

  return (
        <main className="mx-auto max-w-4xl px-6 py-8">
      <Link href="/admin" className="text-sm text-zinc-500 hover:text-zinc-900">← กลับ</Link>
      <h1 className="title mt-3">แก้ไข {court.name}</h1>
      {error && (
        <p className="error">
          {error === "name" ? "ชื่อว่างหรือซ้ำกับคอร์ตอื่น" : "ใช้ได้เฉพาะ JPG, PNG, WEBP ไม่เกิน 2 MB"}
        </p>
      )}

      <div className="grid items-start gap-8 md:grid-cols-2">
        <img id="preview" src={courtImage(court.id)} alt={court.name} className="aspect-[4/3] w-full rounded-xl object-cover" />

        <form action={saveCourt} className="flex flex-col gap-4 text-sm">
          <input type="hidden" name="id" value={court.id} />
          <label>
            ชื่อคอร์ต
            <input name="name" required defaultValue={court.name} className="field mt-1" />
          </label>
          <label>
            สถานะ
            <select name="isActive" defaultValue={String(court.isActive)} className="field mt-1">
              <option value="true">เปิดให้จอง</option>
              <option value="false">ปิดปรับปรุง</option>
            </select>
          </label>
          <label>
            เปลี่ยนรูป (ไม่เลือกก็ได้)
                        <ImageInput />
          </label>
                    <SaveButton />
        </form>
      </div>
    </main>
  );
}