"use client";

import Link from "next/link";
import { DropdownMenu } from "radix-ui";
import { ChevronDown, LogOut, Package, UserRound } from "lucide-react";
import { signOut } from "@/app/(auth)/actions";

export function AccountMenu({ name, onSignOut }: { name: string; onSignOut?: () => void }) {
  const first = name.split(/\s+/)[0] || name;
  return (
    <DropdownMenu.Root modal={false}>
      <DropdownMenu.Trigger className="inline-flex min-h-11 max-w-[11rem] items-center gap-2 rounded-full border border-line bg-surface-2 pl-2 pr-3 text-[0.9375rem] font-medium hover:border-line-strong data-[state=open]:border-line-strong">
        <span className="grid size-7 place-items-center rounded-full bg-brand-deep text-primary-on-brand">
          <UserRound size={16} aria-hidden />
        </span>
        <span className="truncate">{first}</span>
        <ChevronDown size={16} className="shrink-0 text-muted" aria-hidden />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={10}
          className="z-50 min-w-56 rounded-[16px] border border-line bg-surface p-1.5 shadow-[0_20px_48px_-16px_var(--shadow)]"
        >
          <DropdownMenu.Label className="truncate px-3 py-2 text-sm text-muted">{name}</DropdownMenu.Label>
          <DropdownMenu.Item asChild>
            <Link href="/account" className="flex min-h-11 items-center gap-3 rounded-[10px] px-3 outline-none data-[highlighted]:bg-surface-2">
              <UserRound size={18} aria-hidden /> Миний бүртгэл
            </Link>
          </DropdownMenu.Item>
          <DropdownMenu.Item asChild>
            <Link href="/account#orders" className="flex min-h-11 items-center gap-3 rounded-[10px] px-3 outline-none data-[highlighted]:bg-surface-2">
              <Package size={18} aria-hidden /> Миний захиалгууд
            </Link>
          </DropdownMenu.Item>
          <DropdownMenu.Separator className="my-1 h-px bg-line" />
          {onSignOut ? (
            <DropdownMenu.Item
              onSelect={onSignOut}
              className="flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-[10px] px-3 text-left outline-none data-[highlighted]:bg-surface-2"
            >
              <LogOut size={18} aria-hidden /> Гарах
            </DropdownMenu.Item>
          ) : (
            <form action={signOut}>
              <DropdownMenu.Item asChild>
                <button type="submit" className="flex min-h-11 w-full items-center gap-3 rounded-[10px] px-3 text-left outline-none data-[highlighted]:bg-surface-2">
                  <LogOut size={18} aria-hidden /> Гарах
                </button>
              </DropdownMenu.Item>
            </form>
          )}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
