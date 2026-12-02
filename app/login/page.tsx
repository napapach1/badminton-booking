import Link from "next/link";
import { redirect } from "next/navigation";
import { checkPassword, createSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function login(formData: FormData) {
  "use server";
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const user = await prisma.user.findUnique({ where: { email } });

  if (!user || !checkPassword(password, user.passwordHash)) redirect("/login?error=1");
  await createSession(user.id);
  redirect("/account");
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  return (
    <main className="mx-auto max-w-md p-8">
      <h1 className="mb-4 text-2xl font-bold">ล็อกอิน</h1>
      {error && <p className="mb-3 text-red-600">อีเมลหรือรหัสผ่านไม่ถูกต้อง</p>}
      <form action={login} className="flex flex-col gap-3">
        <input name="email" type="email" required placeholder="อีเมล" className="rounded border p-2" />
        <input name="password" type="password" required placeholder="รหัสผ่าน" className="rounded border p-2" />
        <button className="rounded bg-green-600 p-2 text-white">ล็อกอิน</button>
      </form>
      <Link href="/register" className="mt-4 block underline">ยังไม่มีบัญชี? สมัครสมาชิก</Link>
    </main>
  );
}