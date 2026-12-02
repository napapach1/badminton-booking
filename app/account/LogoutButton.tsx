"use client";

import { useRef } from "react";

export default function LogoutButton({ action }: { action: () => Promise<void> }) {
  const dialog = useRef<HTMLDialogElement>(null);

  return (
    <>
      <button
        type="button"
        onClick={() => dialog.current?.showModal()}
        className="mt-8 text-sm text-zinc-500 hover:text-zinc-900"
      >
        ออกจากระบบ
      </button>

      <dialog ref={dialog} className="m-auto w-72 rounded-xl p-6 text-center backdrop:bg-black/40">
        <p className="mb-5 font-medium">ต้องการออกจากระบบใช่ไหม</p>
        <div className="flex justify-center gap-3">
          <button
            type="button"
            onClick={() => dialog.current?.close()}
            className="rounded-lg border border-zinc-200 px-5 py-2.5 text-sm"
          >
            ยกเลิก
          </button>
          <form action={action}>
            <button className="btn">ออกจากระบบ</button>
          </form>
        </div>
      </dialog>
    </>
  );
}