"use client";

import Link from "next/link";
import { useState } from "react";

// Avoid downloading a heavy destination (such as the project map) on sight.
export default function IntentLink({ href, children, ...props }) {
  const [interested, setInterested] = useState(false);
  const prepare = () => setInterested(true);

  return (
    <Link
      {...props}
      href={href}
      prefetch={interested ? null : false}
      onMouseEnter={prepare}
      onFocus={prepare}
      onTouchStart={prepare}
    >
      {children}
    </Link>
  );
}
