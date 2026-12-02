import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function Home() {
  const courts = await prisma.court.findMany({
    orderBy: { id: "asc" },
  });

  return (
    <main className="mx-auto max-w-4xl p-8">
      <h1 className="text-2xl font-bold">จองสนามแบดมินตัน</h1>
      <p className="mt-1">จำนวนคอร์ต: {courts.length}</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {courts.map((court) => (
          <div key={court.id} className="rounded-xl border p-6 shadow-sm">
            <h2 className="text-lg font-semibold">🏸 {court.name}</h2>
            <p className={court.isActive ? "text-green-600" : "text-red-600"}>
              {court.isActive ? "เปิดให้จอง" : "ปิดปรับปรุง"}
            </p>
          </div>
        ))}
      </div>
    </main>
  );
}