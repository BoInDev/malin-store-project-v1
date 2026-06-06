import { ClipboardList, CheckCircle2, Truck, PackageCheck, XCircle } from "lucide-react";
import { cn, formatDate } from "@/lib/utils";

interface OrderTimelineProps {
  statusBillId: number;
  addDate: string;
  paymentDate?: string | null;
}

interface TimelineStep {
  id: number;
  label: string;
  icon: React.ElementType;
  color: string;
}

const STEPS: TimelineStep[] = [
  { id: 1, label: "ສ້າງຄຳສັ່ງ", icon: ClipboardList, color: "text-blue-500 bg-blue-50 border-blue-200" },
  { id: 2, label: "ຢືນຢັນແລ້ວ", icon: CheckCircle2, color: "text-indigo-500 bg-indigo-50 border-indigo-200" },
  { id: 3, label: "ກຳລັງສົ່ງ", icon: Truck, color: "text-purple-500 bg-purple-50 border-purple-200" },
  { id: 4, label: "ສຳເລັດ", icon: PackageCheck, color: "text-green-500 bg-green-50 border-green-200" },
];

export function OrderTimeline({ statusBillId, addDate, paymentDate }: OrderTimelineProps) {
  const isCancelled = statusBillId === 0;

  if (isCancelled) {
    return (
      <div className="flex items-center gap-3 rounded-lg border border-red-200 bg-red-50 p-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-full border border-red-200 bg-red-50">
          <XCircle className="h-5 w-5 text-red-500" />
        </div>
        <div>
          <p className="font-medium text-red-700">ຍົກເລີກຄຳສັ່ງ</p>
          <p className="text-xs text-red-500">{formatDate(addDate, "datetime")}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-2">
      {STEPS.map((step, idx) => {
        const isActive = statusBillId >= step.id;
        const isCurrent = statusBillId === step.id;
        const Icon = step.icon;

        return (
          <div key={step.id} className="flex flex-1 flex-col items-center gap-1">
            <div className="flex w-full items-center">
              <div
                className={cn(
                  "flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 transition-all",
                  isActive
                    ? step.color
                    : "border-muted bg-muted/40 text-muted-foreground"
                )}
              >
                <Icon className="h-4 w-4" />
              </div>
              {idx < STEPS.length - 1 && (
                <div
                  className={cn(
                    "h-0.5 flex-1 transition-all",
                    statusBillId > step.id ? "bg-primary" : "bg-muted"
                  )}
                />
              )}
            </div>
            <p
              className={cn(
                "text-center text-[11px] font-medium",
                isActive ? "text-foreground" : "text-muted-foreground",
                isCurrent && "text-primary"
              )}
            >
              {step.label}
            </p>
            {step.id === 1 && (
              <p className="text-[10px] text-muted-foreground">{formatDate(addDate, "short")}</p>
            )}
            {step.id === 2 && paymentDate && isActive && (
              <p className="text-[10px] text-muted-foreground">{formatDate(paymentDate, "short")}</p>
            )}
          </div>
        );
      })}
    </div>
  );
}
