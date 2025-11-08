"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function SignUpPage() {
  const router = useRouter();

  useEffect(() => {
    router.push("/signin");
  }, [router]);

  return <div />;
}
