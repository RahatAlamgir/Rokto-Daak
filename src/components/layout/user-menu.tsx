"use client";

import { LayoutDashboard, LogOut, Settings, User } from "lucide-react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { useTransition } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { UserAvatar } from "@/components/shared/user-avatar";
import { signOut } from "@/features/auth/actions";

interface UserMenuProps {
  name: string;
  email: string;
  avatarPath?: string | null;
  avatarVersion?: string;
}

export function UserMenu({ name, email, avatarPath, avatarVersion }: UserMenuProps) {
  const t = useTranslations("menu");
  const [pending, startTransition] = useTransition();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={t("account")}
        className="flex size-11 items-center justify-center rounded-full"
      >
        <UserAvatar name={name || email} path={avatarPath} version={avatarVersion} size={40} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-56">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="flex flex-col gap-0.5">
            <span className="text-sm font-semibold text-foreground">{name || email}</span>
            {name ? <span className="text-xs text-muted-foreground">{email}</span> : null}
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem render={<Link href="/dashboard" />} className="min-h-11 text-[15px]">
          <LayoutDashboard aria-hidden="true" />
          {t("dashboard")}
        </DropdownMenuItem>
        <DropdownMenuItem render={<Link href="/profile/edit" />} className="min-h-11 text-[15px]">
          <User aria-hidden="true" />
          {t("editProfile")}
        </DropdownMenuItem>
        <DropdownMenuItem render={<Link href="/settings" />} className="min-h-11 text-[15px]">
          <Settings aria-hidden="true" />
          {t("settings")}
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          className="min-h-11 text-[15px]"
          disabled={pending}
          onClick={() => startTransition(() => signOut())}
        >
          <LogOut aria-hidden="true" />
          {t("logout")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
