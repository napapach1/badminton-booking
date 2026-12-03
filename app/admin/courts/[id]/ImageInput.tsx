"use client";

import type { ChangeEvent } from "react";

export default function ImageInput() {
  async function resize(e: ChangeEvent<HTMLInputElement>) {
    const input = e.currentTarget;
    const file = input.files?.[0];
    if (!file) return;

    input.setCustomValidity("กำลังย่อรูป รอสักครู่");
    try {
      const image = await createImageBitmap(file);
      const scale = Math.min(1, 1600 / Math.max(image.width, image.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(image.width * scale);
      canvas.height = Math.round(image.height * scale);

      const ctx = canvas.getContext("2d")!;
      ctx.fillStyle = "white";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);

      const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", 0.85));
      if (!blob) throw new Error("resize failed");

      const transfer = new DataTransfer();
      transfer.items.add(new File([blob], "court.jpg", { type: "image/jpeg" }));
      input.files = transfer.files;
      
      const preview = document.getElementById("preview") as HTMLImageElement | null;
      if (preview) preview.src = URL.createObjectURL(blob);
    } catch {
      input.value = "";
      alert("เปิดรูปนี้ไม่ได้ ลองใช้ไฟล์ JPG หรือ PNG");
    }
    input.setCustomValidity("");
  }

  return (
    <input
      type="file"
      name="image"
      accept="image/jpeg,image/png,image/webp"
      onChange={resize}
      className="field mt-1"
    />
  );
}