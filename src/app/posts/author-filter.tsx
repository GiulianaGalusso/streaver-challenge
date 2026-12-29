import { UsersRound } from "lucide-react";
import type { User } from "@/generated/prisma/client";
import {
  Select, SelectContent, SelectItem, SelectSeparator, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { AuthorAvatar } from "./author-avatar";

type Props = {
  authors: User[];
  value: string;
  onChange: (id: string) => void;
};

const option = "min-h-11 cursor-pointer rounded-lg px-3 pr-8 transition-colors data-[state=checked]:bg-accent data-[state=checked]:font-semibold data-[state=checked]:text-accent-foreground focus:bg-teal-100/70";

export function AuthorFilter({ authors, value, onChange }: Props) {
  const selected = authors.find((author) => String(author.id) === value);
  const allIcon = <UsersRound aria-hidden="true" className="size-[18px] text-primary" />;

  return (
    <Select value={value || "all"} onValueChange={(id) => onChange(id === "all" ? "" : id)}>
      <SelectTrigger
        aria-label={`Filter by author: ${selected?.name ?? "All authors"}`}
        className="w-full min-w-0 rounded-xl border-white/30 bg-white px-3.5 font-medium text-foreground shadow-sm hover:bg-slate-50 focus-visible:ring-teal-300 data-[size=default]:h-12 data-[state=open]:ring-2 data-[state=open]:ring-teal-300 sm:w-72"
      >
        <SelectValue>
          {selected ? <AuthorAvatar user={selected} small /> : allIcon}
          <span className="truncate">{selected?.name ?? "All authors"}</span>
        </SelectValue>
      </SelectTrigger>
      <SelectContent
        position="popper"
        align="end"
        collisionPadding={12}
        className="max-h-[min(25rem,var(--radix-select-content-available-height))] w-(--radix-select-trigger-width) rounded-xl p-0.5 shadow-lg"
      >
        <SelectItem value="all" className={option}>
          <span className="grid size-6 place-items-center">{allIcon}</span>
          All authors
        </SelectItem>
        <SelectSeparator />
        {authors.map((user) => (
          <SelectItem key={user.id} value={String(user.id)} textValue={user.name} className={option}>
            <AuthorAvatar user={user} small />
            {user.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
