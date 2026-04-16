"use client";

import Head from "next/head";

export default function Favicon() {
  return (
    <Head>
      <link href="/favicon.ico" rel="icon" />
      <link
        href="/favicon-16x16.png"
        rel="icon"
        sizes="16x16"
        type="image/png"
      />
      <link
        href="/favicon-32x32.png"
        rel="icon"
        sizes="32x32"
        type="image/png"
      />
      <link href="/apple-touch-icon.png" rel="apple-touch-icon" />
    </Head>
  );
}
