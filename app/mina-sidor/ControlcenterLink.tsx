import Link from "next/link";

export default function ControlcenterLink() {
  return <Link href="/kontrollcenter" prefetch={false}
    className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#27666A] px-5 py-3 font-semibold text-white hover:bg-[#1e5255] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#27666A]">
    Öppna Kontrollcentret <span aria-hidden="true">→</span>
  </Link>;
}
