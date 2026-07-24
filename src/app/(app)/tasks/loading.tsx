import { Skeleton } from "@/components/ui/skeleton";

export default function TasksLoading() {
  return (
    <main className="p-8">
      <Skeleton className="h-9 w-48" />
      <Skeleton className="mt-2 h-5 w-96" />
      <div className="mt-6 flex gap-3">
        <Skeleton className="h-9 w-40" />
        <Skeleton className="h-9 w-40" />
        <Skeleton className="h-9 w-44" />
      </div>
      <div className="mt-6 flex flex-col gap-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-16 w-full rounded-lg" />
        ))}
      </div>
    </main>
  );
}
