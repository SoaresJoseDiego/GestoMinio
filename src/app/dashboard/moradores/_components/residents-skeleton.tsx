import { Skeleton } from "@/components/ui/skeleton";

export function ResidentsSkeleton() {
  return (
    <div className="flex flex-col gap-6" role="status" aria-label="Carregando moradores">
      <Skeleton className="h-28 w-full" />
      <Skeleton className="h-96 w-full" />
    </div>
  );
}
