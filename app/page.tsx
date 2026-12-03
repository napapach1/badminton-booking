import Link from "next/link";
import { courtImage } from "@/lib/court-image";
import { prisma } from "@/lib/prisma";
import HeroSlider from "./HeroSlider";

export const dynamic = "force-dynamic";

const steps = [
  ["01", "เลือกเวลา", "ดูตารางว่างของทุกคอร์ต"],
  ["02", "ยืนยันการจอง", "ล็อกอินแล้วกดจองได้เลย"],
  ["03", "มาตีแบด", "ยกเลิกได้ล่วงหน้าเกิน 2 ชั่วโมง"],
];

const slides = ["/slides/1.jpg", "/slides/2.jpg", "/slides/3.jpg"];
export default async function Home() {
  const courts = await prisma.court.findMany({ orderBy: { id: "asc" } });

  return (
    <main>
            <HeroSlider images={slides}>
        <p className="text-sm tracking-widest text-white/80">เปิดทุกวัน 09:00–22:00 น.</p>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">จองคอร์ตแบดมินตัน</h1>
        <p className="mt-4 text-white/80">เช็กเวลาว่างและจองออนไลน์ได้ในไม่กี่คลิก</p>
        <Link
          href="/schedule"
          className="mt-8 inline-block rounded-lg bg-white px-6 py-3 text-sm font-medium text-zinc-900 hover:bg-zinc-200"
        >
          ดูตารางว่าง
        </Link>
      </HeroSlider>

      <div className="mx-auto max-w-4xl px-6">
        <section className="grid gap-8 py-16 sm:grid-cols-3">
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
          <div className="grid gap-5 sm:grid-cols-2">
            {courts.map((court) => (
              <Link
                key={court.id}
                href="/schedule"
                className="rounded-xl border border-zinc-200 p-4 transition hover:border-zinc-900"
              >
                <img src={courtImage(court.id)} alt={court.name} className="mb-4 aspect-video w-full rounded-lg object-cover" />
                <h3 className="font-medium">{court.name}</h3>
                <p className="mt-1 text-sm text-zinc-500">
                  {court.isActive ? "เปิดให้จอง" : "ปิดปรับปรุง"}
                </p>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}