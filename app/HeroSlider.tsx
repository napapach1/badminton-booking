"use client";

import { useEffect, useState, type ReactNode } from "react";

export default function HeroSlider({ images, children }: { images: string[]; children: ReactNode }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (images.length < 2) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % images.length), 5000);
    return () => clearInterval(timer);
  }, [images.length]);

  return (
    <section className="relative flex min-h-[75vh] items-center justify-center overflow-hidden bg-zinc-900">
      <div
        className="absolute inset-0 flex transition-transform duration-1000 ease-in-out"
        style={{ transform: `translateX(-${index * 100}%)` }}
      >
        {images.map((src, i) => (
          <img key={i} src={src} alt="" className="h-full w-full shrink-0 object-cover" />
        ))}
      </div>

      {/* ชั้นสีดำโปร่งแสง ให้อ่านตัวหนังสือง่าย */}
      <div className="absolute inset-0 bg-black/50" />

      <div className="relative px-6 py-20 text-center text-white">{children}</div>
    </section>
  );
}