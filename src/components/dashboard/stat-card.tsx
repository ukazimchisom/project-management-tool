import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

type StatCardProps = {
  label: string;
  value: number;
  icon: LucideIcon;
  tone?: "default" | "warning" | "success";
};

const toneStyles = {
  default: "bg-muted text-foreground",
  warning: "bg-destructive/10 text-destructive",
  success: "bg-secondary text-secondary-foreground",
};

export function StatCard({
  label,
  value,
  icon: Icon,
  tone = "default",
}: StatCardProps) {
  return (
    <Card>
      <CardContent className="flex flex-col gap-4">
        <div className="flex flex-1 justify-between gap-6">
          <div
            className={cn(
              "flex size-10 shrink-0 items-center justify-center rounded-lg",
              toneStyles[tone],
            )}
          >
            <Icon className="size-5" />
          </div>
          <p className="text-2xl font-bold text-foreground">{value}</p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground text-center">{label}</p>
        </div>
      </CardContent>
    </Card>
  );
}
