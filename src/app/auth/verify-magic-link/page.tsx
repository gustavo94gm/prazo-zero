import { Suspense } from "react";
import VerifyMagicLinkContent from "../../(auth)/verify-magic-link/VerifyMagicLinkContent";

export default function VerifyMagicLinkPage() {
  return (
    <div className="min-h-screen relative flex items-center justify-center overflow-hidden">
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-gradient-to-b from-[#007a55] via-[#1d293d] to-[#1a2536]" />
        <div className="absolute bottom-0 h-1/4 w-full bg-gradient-to-b from-[#1a2536] to-[#ffffff33] opacity-40" />
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPjxkZWZzPjxsaW5lYXJHcmFkaWVudCBpZD0iZyIgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiIHgxPSIwJSIgeTE9IjAlIiB4Mj0iMTAwJSIgeTI9IjEwMCUiPjxzdG9wIHN0b3AtY29sb3I9IiMwMDdhNTUiIG9mZnNldD0iMCUiLz48c3RvcCBzdG9wLWNvbG9yPSIjMWQyOTNkIiBvZmZzZXQ9IjgwJSIvPjxzdG9wIHN0b3AtY29sb3I9IiMxYTI1MzYiIG9mZnNldD0iMTAwJSIvPjwvbGluZWFyR3JhZGllbnQ+PC9kZWZzPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9InVybCgjZykiIC8+PC9zdmc+')] opacity-30" />
        <div className="absolute inset-0 animate-stripes bg-[linear-gradient(135deg,#007a55 25%,transparent 25%,transparent 50%,#1d293d 50%,#1d293d 75%,transparent 75%,transparent)] bg-[length:20px_20px] opacity-20" />
      </div>

      <div className="relative z-10 flex w-full max-w-md mx-auto p-4">
        <div className="backdrop-blur-md bg-white/90 rounded-2xl p-8 shadow-2xl w-full">
          <Suspense fallback={<div>Carregando...</div>}>
            <VerifyMagicLinkContent />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
