import { Users } from "lucide-react";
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

export function AuthorFilter({ authors, value, onChange }: Props) {
  return (
    <Select value={value || "all"} onValueChange={(id) => onChange(id === "all" ? "" : id)}>
      <SelectTrigger
        aria-label="Filter by author"
        className="w-full rounded-xl bg-white px-3.5 font-medium shadow-xs hover:border-slate-400 focus-visible:ring-indigo-200 data-[size=default]:h-11 data-[state=open]:border-primary sm:w-72"
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent
        position="popper"
        align="end"
        collisionPadding={12}
        className="max-h-[min(24rem,var(--radix-select-content-available-height))] w-(--radix-select-trigger-width) rounded-xl p-0.5"
      >
        <SelectItem value="all" className="min-h-11 cursor-pointer rounded-lg font-medium">
          <span className="grid size-6 place-items-center"><Users aria-hidden="true" /></span>
          All authors
        </SelectItem>
        <SelectSeparator />
        {authors.map((user) => (
          <SelectItem
            key={user.id}
            value={String(user.id)}
            textValue={user.name}
            className="min-h-11 cursor-pointer rounded-lg data-[state=checked]:font-semibold data-[state=checked]:text-indigo-700"
          >
            <AuthorAvatar user={user} small />
            {user.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
