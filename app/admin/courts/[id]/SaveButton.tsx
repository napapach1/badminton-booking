"use client";

import { useFormStatus } from "react-dom";

export default function SaveButton({ label = "บันทึก", pendingLabel = "กำลังบันทึก..." }) {
  const { pending } = useFormStatus();

  return (
    <button disabled={pending} className="btn disabled:opacity-50">
      {pending ? pendingLabel : label}
    </button>
  );
}