"use client";

import { useFormStatus } from "react-dom";

export default function SaveButton() {
  const { pending } = useFormStatus();

  return (
    <button disabled={pending} className="btn disabled:opacity-50">
      {pending ? "กำลังบันทึก..." : "บันทึก"}
    </button>
  );
}