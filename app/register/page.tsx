import Link from "next/link";
import { redirect } from "next/navigation";
import { createSession, hashPassword } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function register(formData: FormData) {
  "use server";
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!name || !email || password.length < 8) redirect("/register?error=1");
  if (await prisma.user.findUnique({ where: { email } })) redirect("/register?error=1");

  const user = await prisma.user.create({
    data: { name, email, passwordHash: hashPassword(password) },
  });
  await createSession(user.id);
  redirect("/account");
}

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  return (
    <main className="page">
      <h1 className="title">สมัครสมาชิก</h1>
      {error && <p className="error">ข้อมูลไม่ถูกต้อง หรืออีเมลนี้ถูกใช้แล้ว</p>}
      <form action={register} className="flex flex-col gap-3">
        <input name="name" required placeholder="ชื่อ" className="field" />
        <input name="email" type="email" required placeholder="อีเมล" className="field" />
        <input name="password" type="password" required minLength={8} placeholder="รหัสผ่าน (8 ตัวขึ้นไป)" className="field" />
        <button className="btn">สมัคร</button>
      </form>
      <Link href="/login" className="mt-6 block text-sm text-zinc-500 hover:text-zinc-900">
        มีบัญชีแล้ว? ล็อกอิน
      </Link>
    </main>
  );
}