"use client";

import dynamic from "next/dynamic";

const RealtimeProvider = dynamic(() => import("./RealtimeProvider"), {
  ssr: false,
});

export default function ClientRealtimeProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  return <RealtimeProvider>{children}</RealtimeProvider>;
}
