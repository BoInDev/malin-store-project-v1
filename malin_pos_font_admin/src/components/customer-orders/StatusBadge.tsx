import { Badge } from "@/components/ui/badge";

const STATUS_MAP: Record<
  number,
  { label: string; variant: "warning" | "info" | "default" | "success" | "destructive" | "outline" }
> = {
  0: { label: "ຍົກເລີກ",     variant: "destructive" },
  1: { label: "ລໍຖ້າຢືນຢັນ", variant: "warning" },
  2: { label: "ຢືນຢັນແລ້ວ",  variant: "info" },
  3: { label: "ກຳລັງສົ່ງ",   variant: "default" },
  4: { label: "ສຳເລັດ",      variant: "success" },
  5: { label: "ຂໍຍົກເລີກ",   variant: "destructive" },
};

interface StatusBadgeProps {
  status: number;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = STATUS_MAP[status] ?? { label: "ບໍ່ຮູ້", variant: "secondary" as any };
  return (
    <Badge variant={config.variant} className={className}>
      {config.label}
    </Badge>
  );
}
