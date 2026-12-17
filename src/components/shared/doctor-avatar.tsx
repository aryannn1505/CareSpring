"use client";

import { useState } from "react";
import Image from "next/image";
import { cn, getInitials } from "@/lib/utils";

// Shows the doctor's photo. If there is no photo (or it fails to load),
// we fall back to their initials so the layout never breaks.
export function DoctorAvatar({
  name,
  imageUrl,
  size = 64,
  className,
}: {
  name: string;
  imageUrl?: string | null;
  size?: number;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (!imageUrl || failed) {
    return (
      <div
        style={{ width: size, height: size }}
        className={cn(
          "flex shrink-0 items-center justify-center rounded-2xl bg-brand-100 font-bold text-brand-700",
          className
        )}
        aria-label={name}
      >
        {getInitials(name)}
      </div>
    );
  }

  return (
    <Image
      src={imageUrl}
      alt={`Photo of Dr. ${name}`}
      width={size}
      height={size}
      onError={() => setFailed(true)}
      style={{ width: size, height: size }}
      className={cn("shrink-0 rounded-2xl bg-brand-50 object-cover", className)}
    />
  );
}
