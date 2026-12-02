import Link from "next/link";
import { redirect } from "next/navigation";
import { checkPassword, createSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import LoginButton from "./LoginButton";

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
    <main className="page">
      <h1 className="title">ล็อกอิน</h1>
      {error && <p className="error">อีเมลหรือรหัสผ่านไม่ถูกต้อง</p>}
      <form action={login} className="flex flex-col gap-3">
        <input name="email" type="email" required placeholder="อีเมล" className="field" />
        <input name="password" type="password" required placeholder="รหัสผ่าน" className="field" />
                <LoginButton />
      </form>
      <Link href="/register" className="mt-6 block text-sm text-zinc-500 hover:text-zinc-900">
        ยังไม่มีบัญชี? สมัครสมาชิก
      </Link>
    </main>
  );
}