import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto max-w-7xl px-5 py-12 sm:px-10 sm:py-20">
      <div className="relative isolate overflow-hidden rounded-3xl bg-[#e3ece4] px-8 py-14 sm:px-16 sm:py-24">
        <h1 className="max-w-lg font-serif text-6xl leading-none tracking-tight sm:text-8xl">
          A collection of voices.
        </h1>
        <Link href="/posts" className="mt-9 inline-flex items-center gap-5 rounded-full bg-[#17332c] px-6 py-3 font-medium text-white hover:bg-teal-900">
          Browse posts <span aria-hidden="true">→</span>
        </Link>
        <svg aria-hidden="true" viewBox="0 0 500 400" className="absolute right-0 bottom-0 -z-10 hidden w-2/5 lg:block">
          <circle cx="285" cy="142" r="106" fill="#ed784a"/>
          <path d="M0 400Q140 140 280 190T500 120V400Z" fill="#92b3a1"/>
          <path d="M50 400Q210 330 300 260T500 215V400Z" fill="#467b66"/>
          <path d="M0 400Q200 290 500 315V400Z" fill="#17332c"/>
        </svg>
      </div>
    </main>
  );
}
