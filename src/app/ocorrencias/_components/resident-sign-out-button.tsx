"use client";

import { LogOutIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useSignOut } from "@/hooks/use-sign-out";
import { signOutResident } from "../actions/sign-out";

export function ResidentSignOutButton() {
  const { isPending, handleSignOut } = useSignOut(signOutResident, "/");

  return (
    <Button variant="ghost" onClick={handleSignOut} disabled={isPending}>
      {isPending ? (
        <Spinner data-icon="inline-start" />
      ) : (
        <LogOutIcon data-icon="inline-start" />
      )}
      Sair
    </Button>
  );
}
