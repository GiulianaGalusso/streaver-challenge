import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import type { User } from "@/generated/prisma/client";

const tones = [
  "bg-[#d1f4eb] text-[#086356]",
  "bg-blue-100 text-blue-800",
  "bg-violet-100 text-violet-800",
  "bg-pink-100 text-pink-800",
  "bg-amber-100 text-amber-900",
  "bg-emerald-100 text-emerald-800",
  "bg-cyan-100 text-cyan-900",
  "bg-purple-100 text-purple-800",
  "bg-rose-100 text-rose-800",
  "bg-sky-100 text-sky-900",
];

export function AuthorAvatar({ user, small = false }: { user: User; small?: boolean }) {
  const initials = user.name
    .replace(/^(Mr|Mrs|Ms|Dr)\.\s+/, "")
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <Avatar aria-hidden="true" size={small ? "sm" : "lg"} className="font-semibold tracking-tight ring-1 ring-black/5 ring-offset-2 ring-offset-white">
      <AvatarFallback className={tones[(user.id - 1) % tones.length]}>
        {initials}
      </AvatarFallback>
    </Avatar>
  );
}
