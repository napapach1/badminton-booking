"use client";

import { useEffect, useState } from "react";

export default function Toast({ message }: { message: string }) {
  const [show, setShow] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShow(false);
      window.history.replaceState(null, "", window.location.pathname);
    }, 3000);
    return () => clearTimeout(timer);
  }, []);

  if (!show) return null;

  return (
    <div role="status" className="fixed right-6 bottom-6 z-50 rounded-lg bg-green-600 px-5 py-3 text-sm text-white shadow-lg">
      ✓ {message}
    </div>
  );
}