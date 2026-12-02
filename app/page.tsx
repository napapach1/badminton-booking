import Link from "next/link";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const steps = [
  ["01", "เลือกเวลา", "ดูตารางว่างของทุกคอร์ต"],
  ["02", "ยืนยันการจอง", "ล็อกอินแล้วกดจองได้เลย"],
  ["03", "มาตีแบด", "ยกเลิกได้ล่วงหน้าเกิน 2 ชั่วโมง"],
];

export default async function Home() {
  const courts = await prisma.court.findMany({ orderBy: { id: "asc" } });

  return (
    <main className="mx-auto max-w-4xl px-6">
      <section className="py-24 text-center">
        <p className="text-sm tracking-widest text-zinc-400">เปิดทุกวัน 09:00–22:00 น.</p>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">จองคอร์ตแบดมินตัน</h1>
        <p className="mt-4 text-zinc-500">เช็กเวลาว่างและจองออนไลน์ได้ในไม่กี่คลิก</p>
        <Link href="/schedule" className="btn mt-8 inline-block">ดูตารางว่าง</Link>
      </section>

      <section className="grid gap-8 border-t border-zinc-100 py-16 sm:grid-cols-3">
        {steps.map(([no, title, text]) => (
          <div key={no}>
            <p className="text-sm text-zinc-300">{no}</p>
            <h2 className="mt-2 font-medium">{title}</h2>
            <p className="mt-1 text-sm text-zinc-500">{text}</p>
          </div>
        ))}
      </section>

      <section className="border-t border-zinc-100 py-16">
        <h2 className="mb-6 text-xl font-semibold">คอร์ตของเรา</h2>
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4">
          {courts.map((court) => (
            <Link
              key={court.id}
              href="/schedule"
              className="rounded-xl border border-zinc-200 p-6 transition hover:border-zinc-900"
            >
              <h3 className="font-medium">{court.name}</h3>
              <p className="mt-8 text-sm text-zinc-500">
                {court.isActive ? "เปิดให้จอง" : "ปิดปรับปรุง"}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}