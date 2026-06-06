"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Plus,
  Banknote,
  CheckCircle,
  XCircle,
  Clock,
  Loader2,
  Eye,
  Phone,
  CreditCard,
} from "lucide-react";
import { toast } from "sonner";
import { saleApi, customerApi } from "@/api";
import { PageHeader } from "@/components/common/page-header";
import { DataTable, Column } from "@/components/common/data-table";
import { SearchBar } from "@/components/common/search-bar";
import { Pagination } from "@/components/common/pagination";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useDebounce } from "@/hooks/use-debounce";
import { formatCurrency, formatDate } from "@/lib/utils";

const paymentSchema = z.object({
  payment_status_id: z.number({ required_error: "ກະລຸນາເລືອກສະຖານະ" }),
  cash_receive: z.number().min(0).default(0),
  credit_card: z.number().min(0).default(0),
  transfer_reference: z.string().optional(),
  bank_name: z.string().optional(),
  payment_description: z.string().optional(),
});

type PaymentForm = z.infer<typeof paymentSchema>;

export default function PaymentsPage() {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search);
  const [filterStatus, setFilterStatus] = useState("all");
  const [updating, setUpdating] = useState<any>(null);
  const [viewing, setViewing] = useState<any>(null);

  const { data: paymentStatuses } = useQuery({
    queryKey: ["payment-statuses"],
    queryFn: () => saleApi.getPaymentStatuses().then((r) => r.data.data),
  });

  const { data: paymentTypes } = useQuery({
    queryKey: ["payment-types"],
    queryFn: () => saleApi.getPaymentTypes().then((r) => r.data.data),
  });

  const { data, isLoading } = useQuery({
    queryKey: ["sales-payments", page, debouncedSearch, filterStatus],
    queryFn: () =>
      saleApi
        .getAll({
          page,
          limit: 10,
          search: debouncedSearch,
          payment_status_id: filterStatus !== "all" ? filterStatus : undefined,
        })
        .then((r) => r.data),
  });

  // ສະຖິຕິ
  const allSales = data?.data || [];
  const totalUnpaid = allSales
    .filter((s: any) => s.payment_status_id !== 1)
    .reduce((sum: number, s: any) => sum + parseFloat(s.grand_total_price), 0);
  const totalPaid = allSales
    .filter((s: any) => s.payment_status_id === 1)
    .reduce((sum: number, s: any) => sum + parseFloat(s.grand_total_price), 0);

  const getStatusBadge = (statusId: number) => {
    const variants: Record<number, any> = {
      1: { variant: "success", icon: CheckCircle, label: "ຈ່າຍແລ້ວ" },
      2: { variant: "destructive", icon: XCircle, label: "ຍັງບໍ່ຈ່າຍ" },
      3: { variant: "warning", icon: Clock, label: "ຈ່າຍບາງສ່ວນ" },
    };
    const v = variants[statusId] || { variant: "secondary", icon: Clock, label: "-" };
    const Icon = v.icon;
    return (
      <Badge variant={v.variant} className="gap-1">
        <Icon className="h-3 w-3" />
        {v.label}
      </Badge>
    );
  };

  const columns: Column<any>[] = [
    {
      key: "sale_bill_number",
      header: "ໃບບິນ",
      render: (r) => <span className="font-medium">{r.sale_bill_number}</span>,
    },
    {
      key: "customer",
      header: "ລູກຄ້າ",
      render: (r) =>
        r.customer ? (
          <div>
            <p className="font-medium">{r.customer.first_name} {r.customer.last_name}</p>
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <Phone className="h-3 w-3" />
              {r.customer.phone_number}
            </p>
          </div>
        ) : (
          <span className="text-muted-foreground">ທົ່ວໄປ</span>
        ),
    },
    {
      key: "grand_total_price",
      header: "ມູນຄ່າ",
      render: (r) => (
        <span className="font-semibold text-primary">{formatCurrency(r.grand_total_price)}</span>
      ),
    },
    {
      key: "paymentType",
      header: "ວິທີຊຳລະ",
      render: (r) => r.paymentType?.payment_type_name || "-",
    },
    {
      key: "payment_status_id",
      header: "ສະຖານະ",
      render: (r) => getStatusBadge(r.payment_status_id),
    },
    {
      key: "add_date",
      header: "ວັນທີ",
      render: (r) => formatDate(r.add_date, "datetime"),
    },
    {
      key: "actions",
      header: "ຈັດການ",
      className: "w-32 text-right",
      render: (row) => (
        <div className="flex justify-end gap-1">
          <Button variant="ghost" size="icon" onClick={() => setViewing(row)}>
            <Eye className="h-4 w-4" />
          </Button>
          {row.payment_status_id !== 1 && (
            <Button
              variant="default"
              size="sm"
              onClick={() => setUpdating(row)}
            >
              <Banknote className="h-4 w-4" />
              ບັນທຶກ
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="ການຊຳລະເງິນ"
        description="ບັນທຶກການໂອນເງິນ ແລະ ຢືນຢັນການຊຳລະຈາກລູກຄ້າ"
      />

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="p-6 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-100 text-green-600">
              <CheckCircle className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">ຮັບເງິນແລ້ວ</p>
              <p className="text-2xl font-bold text-green-600">{formatCurrency(totalPaid)}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-yellow-100 text-yellow-600">
              <Clock className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">ຄ້າງຊຳລະ</p>
              <p className="text-2xl font-bold text-yellow-600">{formatCurrency(totalUnpaid)}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
              <Banknote className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">ບິລທັງໝົດ</p>
              <p className="text-2xl font-bold">{data?.pagination?.totalItems || 0}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <SearchBar value={search} onChange={setSearch} placeholder="ຄົ້ນຫາໃບບິນ..." />
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="ສະຖານະການຊຳລະ" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">ທັງໝົດ</SelectItem>
            <SelectItem value="1">ຈ່າຍແລ້ວ</SelectItem>
            <SelectItem value="2">ຍັງບໍ່ຈ່າຍ</SelectItem>
            <SelectItem value="3">ຈ່າຍບາງສ່ວນ</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <DataTable columns={columns} data={data?.data || []} loading={isLoading} />

      {data?.pagination && (
        <Pagination
          currentPage={data.pagination.currentPage}
          totalPages={data.pagination.totalPages}
          totalItems={data.pagination.totalItems}
          limit={data.pagination.limit}
          onPageChange={setPage}
        />
      )}

      {/* Payment Update Dialog */}
      <PaymentUpdateDialog
        sale={updating}
        onClose={() => setUpdating(null)}
        onSuccess={() => {
          qc.invalidateQueries({ queryKey: ["sales-payments"] });
          setUpdating(null);
        }}
      />

      {/* View Dialog */}
      <Dialog open={!!viewing} onOpenChange={(o) => !o && setViewing(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>ລາຍລະອຽດການຊຳລະ</DialogTitle>
          </DialogHeader>
          {viewing && (
            <div className="space-y-3 text-sm">
              <div className="rounded-lg bg-muted p-4">
                <p className="text-muted-foreground">ໃບບິນ</p>
                <p className="text-lg font-bold">{viewing.sale_bill_number}</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-muted-foreground">ມູນຄ່າ</p>
                  <p className="font-semibold">{formatCurrency(viewing.grand_total_price)}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">ສະຖານະ</p>
                  {getStatusBadge(viewing.payment_status_id)}
                </div>
                <div>
                  <p className="text-muted-foreground">ເງິນສົດ</p>
                  <p>{formatCurrency(viewing.cash_receive || 0)}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">ບັດ/ໂອນ</p>
                  <p>{formatCurrency(viewing.credit_card || 0)}</p>
                </div>
              </div>
              {viewing.payment_description && (
                <div>
                  <p className="text-muted-foreground">ໝາຍເຫດ</p>
                  <p className="rounded-lg border p-2">{viewing.payment_description}</p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ============================================
// Payment Update Dialog
// ============================================
function PaymentUpdateDialog({
  sale,
  onClose,
  onSuccess,
}: {
  sale: any;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const { register, handleSubmit, control, watch, reset, formState: { errors } } = useForm<PaymentForm>({
    resolver: zodResolver(paymentSchema),
    defaultValues: { payment_status_id: 1, cash_receive: 0, credit_card: 0 },
  });

  const cashReceive = watch("cash_receive") || 0;
  const creditCard = watch("credit_card") || 0;
  const totalReceived = parseFloat(String(cashReceive)) + parseFloat(String(creditCard));
  const grandTotal = parseFloat(sale?.grand_total_price || 0);
  const remaining = grandTotal - totalReceived;

  const updateMutation = useMutation({
    mutationFn: (values: PaymentForm) => {
      const description = [
        values.transfer_reference && `ເລກອ້າງອີງ: ${values.transfer_reference}`,
        values.bank_name && `ທະນາຄານ: ${values.bank_name}`,
        values.payment_description,
      ]
        .filter(Boolean)
        .join(" | ");

      return saleApi.updatePayment(sale.sale_item_id, {
        payment_status_id: values.payment_status_id,
        cash_receive: values.cash_receive,
        credit_card: values.credit_card,
        payment_description: description,
      });
    },
    onSuccess: () => {
      toast.success("ບັນທຶກການຊຳລະສຳເລັດ");
      reset();
      onSuccess();
    },
    onError: (e: any) => toast.error(e?.response?.data?.message || "ບັນທຶກລົ້ມເຫລວ"),
  });

  return (
    <Dialog open={!!sale} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>ບັນທຶກການຊຳລະເງິນ</DialogTitle>
        </DialogHeader>

        {sale && (
          <form onSubmit={handleSubmit((v) => updateMutation.mutate(v))} className="space-y-4">
            <div className="rounded-xl bg-muted p-4 text-center">
              <p className="text-sm text-muted-foreground">ໃບບິນ {sale.sale_bill_number}</p>
              <p className="mt-1 text-2xl font-bold text-primary">
                {formatCurrency(grandTotal)}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>ເງິນສົດ</Label>
                <Input
                  type="number"
                  step="any"
                  placeholder="0"
                  {...register("cash_receive", { valueAsNumber: true })}
                />
              </div>
              <div className="space-y-2">
                <Label>ບັດ / ໂອນ</Label>
                <Input
                  type="number"
                  step="any"
                  placeholder="0"
                  {...register("credit_card", { valueAsNumber: true })}
                />
              </div>
            </div>

            <div className="rounded-lg border bg-muted/30 p-3 text-sm">
              <div className="flex justify-between">
                <span>ຮັບລວມ:</span>
                <span className="font-semibold">{formatCurrency(totalReceived)}</span>
              </div>
              <div className="flex justify-between">
                <span>ຍັງເຫຼືອ:</span>
                <span className={`font-semibold ${remaining > 0 ? "text-red-600" : "text-green-600"}`}>
                  {formatCurrency(Math.abs(remaining))}
                  {remaining < 0 && " (ເງິນທອນ)"}
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <Label>ສະຖານະການຊຳລະ *</Label>
              <Controller
                control={control}
                name="payment_status_id"
                render={({ field }) => (
                  <Select
                    value={String(field.value || 1)}
                    onValueChange={(v) => field.onChange(parseInt(v))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">ຈ່າຍຄົບ</SelectItem>
                      <SelectItem value="3">ຈ່າຍບາງສ່ວນ</SelectItem>
                      <SelectItem value="2">ຍັງບໍ່ຈ່າຍ</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>

            {/* Bank Transfer Info — ໃຫ້ປ້ອນເອງ */}
            <div className="rounded-lg border-2 border-dashed border-blue-200 bg-blue-50/50 p-4 dark:border-blue-900 dark:bg-blue-900/10">
              <div className="mb-3 flex items-center gap-2">
                <CreditCard className="h-4 w-4 text-blue-600" />
                <p className="text-sm font-semibold text-blue-700 dark:text-blue-400">
                  ຂໍ້ມູນການໂອນ (ຖ້າມີ)
                </p>
              </div>
              <div className="space-y-2">
                <div className="space-y-1">
                  <Label className="text-xs">ທະນາຄານ</Label>
                  <Input placeholder="ເຊັ່ນ: BCEL, LDB, JDB" {...register("bank_name")} />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">ເລກອ້າງອີງການໂອນ</Label>
                  <Input
                    placeholder="ເຊັ່ນ: 20260508-12345"
                    {...register("transfer_reference")}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label>ໝາຍເຫດ</Label>
              <Textarea
                rows={2}
                placeholder="ຂໍ້ມູນເພີ່ມເຕີມ..."
                {...register("payment_description")}
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={onClose}>
                ຍົກເລີກ
              </Button>
              <Button type="submit" disabled={updateMutation.isPending}>
                {updateMutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                ບັນທຶກການຊຳລະ
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}