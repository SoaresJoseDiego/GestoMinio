import Image from "next/image";
import { Building2Icon } from "lucide-react";
import { CONDOMINIUM } from "@/lib/condominium";

/** Logo do condomínio ou, enquanto ele não é definido, um ícone neutro. */
export function CondominiumLogo() {
  return (
    <div className="flex size-16 items-center justify-center overflow-hidden rounded-md border bg-card text-primary">
      {CONDOMINIUM.logoSrc ? (
        <Image src={CONDOMINIUM.logoSrc} alt="" width={64} height={64} />
      ) : (
        <Building2Icon className="size-8" aria-hidden />
      )}
    </div>
  );
}
