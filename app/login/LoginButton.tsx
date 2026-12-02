"use client";

import { useFormStatus } from "react-dom";

export default function LoginButton() {
  const { pending } = useFormStatus();

  return (
    <>
      <button disabled={pending} className="btn">ล็อกอิน</button>
      {pending && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-white">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-zinc-200 border-t-zinc-900" />
          <p className="text-sm text-zinc-500">กำลังเข้าสู่ระบบ...</p>
        </div>
      )}
    </>
  );
}