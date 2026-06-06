"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { cashFloatApi, pdfApi } from "@/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  DollarSign, PlusCircle, XCircle, RefreshCw, ReceiptText,
  Printer, ArrowDownCircle, ArrowUpCircle, ArrowRightLeft,
  TrendingDown, AlertTriangle, CheckCircle, Settings, Bell,
  ThumbsUp, ThumbsDown,
} from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

// ────────────────────────────────────────────────────────────
// Types
// ────────────────────────────────────────────────────────────
interface CashFloat {
  float_id: number;
  employee_id: number;
  open_amount: string;
  close_amount: string | null;
  expected_amount: string | null;
  difference: string | null;
  note: string | null;
  status: number;
  opened_at: string;
  closed_at: string | null;
  employee?: { first_name: string; last_name: string };
  summary?: { total_bills: number; total_sales: number; total_cash_received: number };
}

interface Denomination { denomination_id: number; amount: number; label: string; sort_order: number }
interface TopupRequest {
  topup_id: number; float_id: number; requested_amount: string; reason: string | null;
  status: "pending" | "approved" | "rejected";
  requester?: { first_name: string; last_name: string };
  approver?: { first_name: string; last_name: string } | null;
  note: string | null; created_at: string;
}
interface CashTransaction {
  txn_id: number; txn_type: "in" | "out"; amount: string; reason: string | null;
  performer?: { first_name: string; last_name: string }; created_at: string;
}
interface CashDrop {
  drop_id: number; amount: string; reason: string | null;
  performer?: { first_name: string; last_name: string }; created_at: string;
}
interface AlertLog {
  alert_id: number; alert_type: string; message: string; triggered_at: string;
  acknowledged_at: string | null;
}

// ────────────────────────────────────────────────────────────
// Helpers
// ────────────────────────────────────────────────────────────
const fmt = (n: number | string | null | undefined) => Number(n || 0).toLocaleString("lo-LA");
const formatDate = (d: string | null) => d ? new Date(d).toLocaleString("lo-LA") : "-";

// ────────────────────────────────────────────────────────────
// Page
// ────────────────────────────────────────────────────────────
export default function CashFloatPage() {
  const qc = useQueryClient();

  // Dialog state
  const [dialog, setDialog] = useState<
    "open" | "close" | "summary" | "transaction" | "topup" | "drop" | "count" | "alertConfig" | null
  >(null);
  const [selectedFloat, setSelectedFloat] = useState<CashFloat | null>(null);
  const [countType, setCountType] = useState<"open" | "close">("open");

  // Form fields
  const [openAmount, setOpenAmount]     = useState("");
  const [closeAmount, setCloseAmount]   = useState("");
  const [note, setNote]                 = useState("");
  const [txnType, setTxnType]           = useState<"in" | "out">("in");
  const [txnAmount, setTxnAmount]       = useState("");
  const [txnReason, setTxnReason]       = useState("");
  const [topupAmount, setTopupAmount]   = useState("");
  const [topupReason, setTopupReason]   = useState("");
  const [dropAmount, setDropAmount]     = useState("");
  const [dropReason, setDropReason]     = useState("");
  const [denomCounts, setDenomCounts]   = useState<Record<number, string>>({});
  const [minAmount, setMinAmount]       = useState("");
  const [maxAmount, setMaxAmount]       = useState("");
  const [topupThreshold, setTopupThreshold] = useState("");
  const [notifyTelegram, setNotifyTelegram] = useState(true);

  // Topup review state
  const [reviewTopup, setReviewTopup]   = useState<TopupRequest | null>(null);
  const [reviewNote, setReviewNote]     = useState("");
  const [reviewAmount, setReviewAmount] = useState("");

  // ── Queries ─────────────────────────────────────────────────
  const { data: currentFloat, refetch: refetchCurrent } = useQuery<CashFloat | null>({
    queryKey: ["cash-float-current"],
    queryFn: () => cashFloatApi.getCurrent().then((r) => r.data?.data ?? null),
  });

  const { data: floats = [] } = useQuery<CashFloat[]>({
    queryKey: ["cash-float-list"],
    queryFn: () => cashFloatApi.getAll({ limit: 30, page: 1 }).then((r) => r.data?.data ?? []),
  });

  const { data: denominations = [] } = useQuery<Denomination[]>({
    queryKey: ["cash-denominations"],
    queryFn: () => cashFloatApi.getDenominations().then((r) => r.data?.data ?? []),
  });

  const { data: balanceData, refetch: refetchBalance } = useQuery({
    queryKey: ["cash-balance", currentFloat?.float_id],
    queryFn: () => cashFloatApi.getBalance(currentFloat!.float_id).then((r) => r.data?.data),
    enabled: !!currentFloat,
    refetchInterval: 30_000,
  });

  const { data: transactions = [] } = useQuery<CashTransaction[]>({
    queryKey: ["cash-transactions", currentFloat?.float_id],
    queryFn: () => cashFloatApi.getTransactions(currentFloat!.float_id).then((r) => r.data?.data ?? []),
    enabled: !!currentFloat,
  });

  const { data: drops = [] } = useQuery<CashDrop[]>({
    queryKey: ["cash-drops", currentFloat?.float_id],
    queryFn: () => cashFloatApi.getDrops(currentFloat!.float_id).then((r) => r.data?.data ?? []),
    enabled: !!currentFloat,
  });

  const { data: topupRes } = useQuery({
    queryKey: ["topup-requests"],
    queryFn: () => cashFloatApi.getTopupRequests({ limit: 50 }).then((r) => r.data),
    refetchInterval: 15_000,
  });
  const topupRequests: TopupRequest[] = topupRes?.data ?? [];
  const pendingTopups = topupRequests.filter((t) => t.status === "pending");

  const { data: alertLogs = [] } = useQuery<AlertLog[]>({
    queryKey: ["cash-alert-logs"],
    queryFn: () => cashFloatApi.getAlertLogs({ limit: 30 }).then((r) => r.data?.data ?? []),
    refetchInterval: 30_000,
  });
  const unackAlerts = alertLogs.filter((a) => !a.acknowledged_at);

  const { data: alertConfig } = useQuery({
    queryKey: ["cash-alert-config"],
    queryFn: () => cashFloatApi.getAlertConfig().then((r) => r.data?.data),
  });

  const { data: summaryRes, refetch: fetchSummary, isFetching: summaryLoading } = useQuery({
    queryKey: ["cash-float-summary", selectedFloat?.float_id],
    queryFn: () => cashFloatApi.getSummary(selectedFloat!.float_id).then((r) => r.data?.data),
    enabled: false,
  });

  // ── Mutations ────────────────────────────────────────────────
  const openMut = useMutation({
    mutationFn: (v: { open_amount: number; note?: string }) => cashFloatApi.open(v),
    onSuccess: () => { toast.success("ເປີດ shift ສຳເລັດ"); invalidateAll(); setDialog(null); setOpenAmount(""); setNote(""); },
    onError: (e: any) => toast.error(e?.response?.data?.message || "ເກີດຂໍ້ຜິດພາດ"),
  });

  const closeMut = useMutation({
    mutationFn: (v: { close_amount: number; note?: string }) => cashFloatApi.close(selectedFloat!.float_id, v),
    onSuccess: () => { toast.success("ປິດ shift ສຳເລັດ"); invalidateAll(); setDialog(null); },
    onError: (e: any) => toast.error(e?.response?.data?.message || "ເກີດຂໍ້ຜິດພາດ"),
  });

  const txnMut = useMutation({
    mutationFn: (v: { txn_type: "in" | "out"; amount: number; reason?: string }) =>
      cashFloatApi.addTransaction(currentFloat!.float_id, v),
    onSuccess: () => {
      toast.success("ບັນທຶກ transaction ສຳເລັດ");
      qc.invalidateQueries({ queryKey: ["cash-transactions"] });
      qc.invalidateQueries({ queryKey: ["cash-balance"] });
      setDialog(null); setTxnAmount(""); setTxnReason("");
    },
    onError: (e: any) => toast.error(e?.response?.data?.message || "ເກີດຂໍ້ຜິດພາດ"),
  });

  const topupMut = useMutation({
    mutationFn: (v: { requested_amount: number; reason?: string }) =>
      cashFloatApi.requestTopup(currentFloat!.float_id, v),
    onSuccess: () => {
      toast.success("ສົ່ງຄຳຂໍ Top-up ສຳເລັດ");
      qc.invalidateQueries({ queryKey: ["topup-requests"] });
      setDialog(null); setTopupAmount(""); setTopupReason("");
    },
    onError: (e: any) => toast.error(e?.response?.data?.message || "ເກີດຂໍ້ຜິດພາດ"),
  });

  const dropMut = useMutation({
    mutationFn: (v: { amount: number; reason?: string }) =>
      cashFloatApi.recordDrop(currentFloat!.float_id, v),
    onSuccess: () => {
      toast.success("ບັນທຶກ Drop ສຳເລັດ");
      qc.invalidateQueries({ queryKey: ["cash-drops"] });
      qc.invalidateQueries({ queryKey: ["cash-balance"] });
      setDialog(null); setDropAmount(""); setDropReason("");
    },
    onError: (e: any) => toast.error(e?.response?.data?.message || "ເກີດຂໍ້ຜິດພາດ"),
  });

  const applyDenomTotal = (total: number, type: "open" | "close") => {
    if (type === "open") {
      setOpenAmount(String(total));
      toast.success(`ນັບໄດ້ ${Number(total).toLocaleString()} ກີບ`);
      setDialog("open");
    } else {
      setCloseAmount(String(total));
      toast.success(`ນັບໄດ້ ${Number(total).toLocaleString()} ກີບ`);
      setDialog("close");
    }
    setDenomCounts({});
  };

  const countMut = useMutation({
    mutationFn: (v: { count_type: "open" | "close"; counts: { denomination_id: number; quantity: number }[] }) =>
      cashFloatApi.saveCounts((selectedFloat?.float_id ?? currentFloat?.float_id)!, v),
    onSuccess: (res, vars) => applyDenomTotal(res.data?.data?.total ?? denomTotal, vars.count_type),
    onError: (e: any) => toast.error(e?.response?.data?.message || "ເກີດຂໍ້ຜິດພາດ"),
  });

  const handleCountSave = (type: "open" | "close") => {
    const counts = denominations.map((d) => ({
      denomination_id: d.denomination_id,
      quantity: parseInt(denomCounts[d.denomination_id] || "0") || 0,
    }));
    const floatId = selectedFloat?.float_id ?? currentFloat?.float_id;
    if (!floatId) {
      // ກ່ອນເປີດ shift — ໃຊ້ local total, ບໍ່ save to DB
      applyDenomTotal(denomTotal, type);
    } else {
      countMut.mutate({ count_type: type, counts });
    }
  };

  const approveMut = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => cashFloatApi.approveTopup(id, data),
    onSuccess: () => { toast.success("ອະນຸມັດ Top-up ສຳເລັດ"); qc.invalidateQueries({ queryKey: ["topup-requests"] }); qc.invalidateQueries({ queryKey: ["cash-transactions"] }); qc.invalidateQueries({ queryKey: ["cash-balance"] }); setReviewTopup(null); },
    onError: (e: any) => toast.error(e?.response?.data?.message || "ເກີດຂໍ້ຜິດພາດ"),
  });

  const rejectMut = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => cashFloatApi.rejectTopup(id, data),
    onSuccess: () => { toast.success("ປະຕິເສດ Top-up ສຳເລັດ"); qc.invalidateQueries({ queryKey: ["topup-requests"] }); setReviewTopup(null); },
    onError: (e: any) => toast.error(e?.response?.data?.message || "ເກີດຂໍ້ຜິດພາດ"),
  });

  const ackMut = useMutation({
    mutationFn: (alertId: number) => cashFloatApi.acknowledgeAlert(alertId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["cash-alert-logs"] }),
  });

  const alertConfigMut = useMutation({
    mutationFn: (data: any) => cashFloatApi.saveAlertConfig(data),
    onSuccess: () => {
      toast.success("ບັນທຶກ alert config ສຳເລັດ");
      qc.invalidateQueries({ queryKey: ["cash-alert-config"] });
      setDialog(null);
    },
    onError: (e: any) => toast.error(e?.response?.data?.message || "ເກີດຂໍ້ຜິດພາດ"),
  });

  const invalidateAll = () => {
    qc.invalidateQueries({ queryKey: ["cash-float-current"] });
    qc.invalidateQueries({ queryKey: ["cash-float-list"] });
    qc.invalidateQueries({ queryKey: ["cash-balance"] });
  };

  // ── Helpers ──────────────────────────────────────────────────
  const openAlertConfig = () => {
    if (alertConfig) {
      setMinAmount(String(alertConfig.min_amount));
      setMaxAmount(String(alertConfig.max_amount));
      setTopupThreshold(String(alertConfig.topup_threshold));
      setNotifyTelegram(!!alertConfig.notify_telegram);
    }
    setDialog("alertConfig");
  };

  const handleViewSummary = (f: CashFloat) => {
    setSelectedFloat(f);
    setDialog("summary");
    setTimeout(() => fetchSummary(), 50);
  };

  const denomTotal = denominations.reduce((sum, d) => {
    const qty = parseInt(denomCounts[d.denomination_id] || "0") || 0;
    return sum + qty * d.amount;
  }, 0);

  // ────────────────────────────────────────────────────────────
  // Render
  // ────────────────────────────────────────────────────────────
  return (
    <div className="p-6 space-y-6">
      {/* ── Header ── */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h1 className="text-2xl font-bold">ຈັດການ Shift / Cash Float</h1>
        <div className="flex gap-2">
          {unackAlerts.length > 0 && (
            <Badge variant="destructive" className="flex items-center gap-1">
              <Bell className="w-3 h-3" /> {unackAlerts.length} alerts
            </Badge>
          )}
          {pendingTopups.length > 0 && (
            <Badge className="bg-amber-500 flex items-center gap-1">
              <AlertTriangle className="w-3 h-3" /> {pendingTopups.length} Top-up ລໍຖ້າ
            </Badge>
          )}
          <Button variant="outline" size="sm" onClick={openAlertConfig}>
            <Settings className="w-4 h-4 mr-1" /> Alert Config
          </Button>
          <Button variant="outline" size="sm" onClick={() => { refetchCurrent(); refetchBalance(); }}>
            <RefreshCw className="w-4 h-4 mr-1" /> ໂຫຼດໃໝ່
          </Button>
        </div>
      </div>

      {/* ── Current Shift + Balance Card ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <DollarSign className="w-5 h-5" /> Shift ປັດຈຸບັນ
            </CardTitle>
          </CardHeader>
          <CardContent>
            {currentFloat ? (
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Badge className="bg-green-500">ເປີດຢູ່</Badge>
                  <span className="text-sm text-muted-foreground">
                    {currentFloat.employee?.first_name} {currentFloat.employee?.last_name}
                  </span>
                  <span className="text-xs text-muted-foreground ml-auto">{formatDate(currentFloat.opened_at)}</span>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">ເງິນເປີດ shift</p>
                  <p className="text-xl font-bold">{fmt(currentFloat.open_amount)} ກີບ</p>
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  <Button size="sm" variant="destructive" onClick={() => { setSelectedFloat(currentFloat); setNote(""); setCloseAmount(""); setDialog("close"); }}>
                    <XCircle className="w-3 h-3 mr-1" /> ປິດ Shift
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => handleViewSummary(currentFloat)}>
                    <ReceiptText className="w-3 h-3 mr-1" /> ສະຫຼຸບ
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => { setCountType("open"); setDenomCounts({}); setDialog("count"); }}>
                    <ArrowRightLeft className="w-3 h-3 mr-1" /> ນັບເງິນ
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-3 py-4">
                <p className="text-muted-foreground text-sm">ບໍ່ມີ shift ທີ່ເປີດຢູ່</p>
                <Button onClick={() => { setNote(""); setOpenAmount(""); setDenomCounts({}); setCountType("open"); setDialog("count"); }}>
                  <PlusCircle className="w-4 h-4 mr-1" /> ເປີດ Shift ໃໝ່
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Balance card */}
        {currentFloat && balanceData && (
          <Card className={balanceData.is_low ? "border-red-400" : balanceData.is_high ? "border-amber-400" : ""}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <TrendingDown className="w-5 h-5" /> ຍອດເງິນໃນ Drawer
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className={`text-2xl font-bold ${balanceData.is_low ? "text-red-600" : "text-green-600"}`}>
                {fmt(balanceData.balance)} ກີບ
              </p>
              <div className="text-xs text-muted-foreground space-y-1">
                <p>ຕ່ຳສຸດ: {fmt(balanceData.min_amount)} · ສູງສຸດ: {fmt(balanceData.max_amount)}</p>
                {balanceData.needs_topup && <p className="text-amber-600 font-medium">⚠️ ຕ້ອງ Top-up!</p>}
                {balanceData.is_high && <p className="text-amber-600 font-medium">⚠️ ເງິນຫຼາຍ — ຄວນ Drop!</p>}
              </div>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" variant="outline" onClick={() => { setTxnType("in"); setTxnAmount(""); setTxnReason(""); setDialog("transaction"); }}>
                  <ArrowDownCircle className="w-3 h-3 mr-1 text-green-600" /> ເງິນເຂົ້າ
                </Button>
                <Button size="sm" variant="outline" onClick={() => { setTxnType("out"); setTxnAmount(""); setTxnReason(""); setDialog("transaction"); }}>
                  <ArrowUpCircle className="w-3 h-3 mr-1 text-red-500" /> ເງິນອອກ
                </Button>
                <Button size="sm" variant="outline" onClick={() => { setTopupAmount(""); setTopupReason(""); setDialog("topup"); }}>
                  <PlusCircle className="w-3 h-3 mr-1 text-blue-500" /> ຂໍ Top-up
                </Button>
                <Button size="sm" variant="outline" onClick={() => { setDropAmount(""); setDropReason(""); setDialog("drop"); }}>
                  <TrendingDown className="w-3 h-3 mr-1 text-purple-500" /> Drop
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* ── Tabs ── */}
      <Tabs defaultValue="history">
        <TabsList>
          <TabsTrigger value="history">ປະຫວັດ Shifts</TabsTrigger>
          <TabsTrigger value="transactions">Transactions{transactions.length > 0 && ` (${transactions.length})`}</TabsTrigger>
          <TabsTrigger value="drops">Drops{drops.length > 0 && ` (${drops.length})`}</TabsTrigger>
          <TabsTrigger value="topup" className="relative">
            Top-up
            {pendingTopups.length > 0 && (
              <span className="ml-1 bg-amber-500 text-white text-xs rounded-full px-1">{pendingTopups.length}</span>
            )}
          </TabsTrigger>
          <TabsTrigger value="alerts" className="relative">
            Alerts
            {unackAlerts.length > 0 && (
              <span className="ml-1 bg-red-500 text-white text-xs rounded-full px-1">{unackAlerts.length}</span>
            )}
          </TabsTrigger>
        </TabsList>

        {/* History tab */}
        <TabsContent value="history">
          <Card>
            <CardContent className="pt-4">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>#</TableHead>
                    <TableHead>ພະນັກງານ</TableHead>
                    <TableHead className="text-right">ເປີດ</TableHead>
                    <TableHead className="text-right">ປິດ</TableHead>
                    <TableHead className="text-right">ຄາດ</TableHead>
                    <TableHead className="text-right">ຕ່າງ</TableHead>
                    <TableHead>ເວລາ</TableHead>
                    <TableHead>ສະຖານະ</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {floats.length === 0 && (
                    <TableRow><TableCell colSpan={9} className="text-center text-muted-foreground py-6">ບໍ່ມີຂໍ້ມູນ</TableCell></TableRow>
                  )}
                  {floats.map((f) => (
                    <TableRow key={f.float_id}>
                      <TableCell>{f.float_id}</TableCell>
                      <TableCell>{f.employee?.first_name} {f.employee?.last_name}</TableCell>
                      <TableCell className="text-right">{fmt(f.open_amount)}</TableCell>
                      <TableCell className="text-right">{fmt(f.close_amount)}</TableCell>
                      <TableCell className="text-right">{fmt(f.expected_amount)}</TableCell>
                      <TableCell className={`text-right font-medium ${parseFloat(f.difference || "0") < 0 ? "text-red-500" : "text-green-600"}`}>
                        {f.difference != null ? fmt(f.difference) : "-"}
                      </TableCell>
                      <TableCell className="text-xs">{formatDate(f.opened_at)}</TableCell>
                      <TableCell>
                        {f.status === 1 ? <Badge className="bg-green-500">ເປີດ</Badge> : <Badge variant="secondary">ປິດ</Badge>}
                      </TableCell>
                      <TableCell>
                        <Button size="sm" variant="ghost" onClick={() => handleViewSummary(f)}>
                          <ReceiptText className="w-4 h-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Transactions tab */}
        <TabsContent value="transactions">
          <Card>
            <CardContent className="pt-4">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ປະເພດ</TableHead>
                    <TableHead className="text-right">ຈຳນວນ</TableHead>
                    <TableHead>ເຫດຜົນ</TableHead>
                    <TableHead>ດຳເນີນໂດຍ</TableHead>
                    <TableHead>ເວລາ</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {transactions.length === 0 && (
                    <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground py-6">ບໍ່ມີ transactions</TableCell></TableRow>
                  )}
                  {transactions.map((t) => (
                    <TableRow key={t.txn_id}>
                      <TableCell>
                        {t.txn_type === "in"
                          ? <Badge className="bg-green-500">ເຂົ້າ</Badge>
                          : <Badge variant="destructive">ອອກ</Badge>}
                      </TableCell>
                      <TableCell className={`text-right font-medium ${t.txn_type === "in" ? "text-green-600" : "text-red-500"}`}>
                        {t.txn_type === "out" ? "-" : "+"}{fmt(t.amount)} ກີບ
                      </TableCell>
                      <TableCell className="text-sm">{t.reason || "-"}</TableCell>
                      <TableCell className="text-sm">{t.performer?.first_name} {t.performer?.last_name}</TableCell>
                      <TableCell className="text-xs">{formatDate(t.created_at)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Drops tab */}
        <TabsContent value="drops">
          <Card>
            <CardContent className="pt-4">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-right">ຈຳນວນ</TableHead>
                    <TableHead>ເຫດຜົນ</TableHead>
                    <TableHead>ດຳເນີນໂດຍ</TableHead>
                    <TableHead>ເວລາ</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {drops.length === 0 && (
                    <TableRow><TableCell colSpan={4} className="text-center text-muted-foreground py-6">ບໍ່ມີ drops</TableCell></TableRow>
                  )}
                  {drops.map((d) => (
                    <TableRow key={d.drop_id}>
                      <TableCell className="text-right font-medium text-purple-600">-{fmt(d.amount)} ກີບ</TableCell>
                      <TableCell className="text-sm">{d.reason || "-"}</TableCell>
                      <TableCell className="text-sm">{d.performer?.first_name} {d.performer?.last_name}</TableCell>
                      <TableCell className="text-xs">{formatDate(d.created_at)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Top-up tab */}
        <TabsContent value="topup">
          <Card>
            <CardContent className="pt-4">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ຜູ້ຂໍ</TableHead>
                    <TableHead className="text-right">ຈຳນວນທີ່ຂໍ</TableHead>
                    <TableHead>ເຫດຜົນ</TableHead>
                    <TableHead>ສະຖານະ</TableHead>
                    <TableHead>ຜູ້ດຳເນີນ</TableHead>
                    <TableHead>ວັນທີ</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {topupRequests.length === 0 && (
                    <TableRow><TableCell colSpan={7} className="text-center text-muted-foreground py-6">ບໍ່ມີຄຳຂໍ</TableCell></TableRow>
                  )}
                  {topupRequests.map((t) => (
                    <TableRow key={t.topup_id} className={t.status === "pending" ? "bg-amber-50 dark:bg-amber-950/20" : ""}>
                      <TableCell>{t.requester?.first_name} {t.requester?.last_name}</TableCell>
                      <TableCell className="text-right font-medium">{fmt(t.requested_amount)} ກີບ</TableCell>
                      <TableCell className="text-sm">{t.reason || "-"}</TableCell>
                      <TableCell>
                        {t.status === "pending"   && <Badge className="bg-amber-500">ລໍຖ້າ</Badge>}
                        {t.status === "approved"  && <Badge className="bg-green-500">ອະນຸມັດ</Badge>}
                        {t.status === "rejected"  && <Badge variant="destructive">ປະຕິເສດ</Badge>}
                      </TableCell>
                      <TableCell className="text-sm">{t.approver ? `${t.approver.first_name} ${t.approver.last_name}` : "-"}</TableCell>
                      <TableCell className="text-xs">{formatDate(t.created_at)}</TableCell>
                      <TableCell>
                        {t.status === "pending" && (
                          <div className="flex gap-1">
                            <Button size="sm" variant="ghost" className="text-green-600" onClick={() => { setReviewTopup(t); setReviewNote(""); setReviewAmount(t.requested_amount); }}>
                              <ThumbsUp className="w-4 h-4" />
                            </Button>
                            <Button size="sm" variant="ghost" className="text-red-500" onClick={() => { rejectMut.mutate({ id: t.topup_id, data: { note: "" } }); }}>
                              <ThumbsDown className="w-4 h-4" />
                            </Button>
                          </div>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Alerts tab */}
        <TabsContent value="alerts">
          <Card>
            <CardContent className="pt-4">
              <div className="space-y-2">
                {alertLogs.length === 0 && <p className="text-center text-muted-foreground py-6">ບໍ່ມີ alerts</p>}
                {alertLogs.map((a) => (
                  <div key={a.alert_id} className={`flex items-start justify-between p-3 rounded border text-sm ${a.acknowledged_at ? "opacity-50" : "border-red-200 bg-red-50 dark:bg-red-950/20"}`}>
                    <div>
                      <Badge variant={a.acknowledged_at ? "secondary" : "destructive"} className="mb-1">{a.alert_type}</Badge>
                      <p>{a.message}</p>
                      <p className="text-xs text-muted-foreground mt-1">{formatDate(a.triggered_at)}</p>
                    </div>
                    {!a.acknowledged_at && (
                      <Button size="sm" variant="ghost" onClick={() => ackMut.mutate(a.alert_id)}>
                        <CheckCircle className="w-4 h-4 text-green-600" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* ── Open Shift Dialog (Step 2) ── */}
      <Dialog open={dialog === "open"} onOpenChange={() => setDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              <span className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold">2</span>
                ຢືນຢັນ & ເປີດ Shift
              </span>
            </DialogTitle>
          </DialogHeader>

          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className="text-muted-foreground">① ນັບກຸ້ມ</span>
            <span>→</span>
            <span className="font-semibold text-primary">② ຢືນຢັນ & ເປີດ</span>
          </div>

          <div className="space-y-3">
            {/* ສະແດງ denomination summary ຖ້ານັບມາ */}
            {denomTotal > 0 && (
              <div className="rounded-lg bg-green-50 dark:bg-green-950/20 border border-green-200 p-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-green-700">✅ ນັບໄດ້ຈາກກ່ອງ</span>
                  <span className="font-bold text-green-700">{fmt(denomTotal)} ກີບ</span>
                </div>
                <p className="text-xs text-green-600 mt-1">ຈຳນວນຂ້າງລຸ່ມຖືກຕື່ມອັດຕະໂນມັດ — ແກ້ໄຂໄດ້</p>
              </div>
            )}

            <div>
              <label className="text-sm font-medium">ຈຳນວນເງິນເປີດ shift (ກີບ) *</label>
              <Input
                type="number" min={1000} step={1000}
                value={openAmount}
                onChange={(e) => setOpenAmount(e.target.value)}
                placeholder="ຕ່ຳສຸດ 1,000 ກີບ"
                className={(() => {
                  const v = parseFloat(openAmount);
                  if (!openAmount) return "";
                  if (v < 1000 || v > 100_000_000) return "border-destructive";
                  if (v < 10_000) return "border-yellow-400";
                  return "border-green-400";
                })()}
              />
              {(() => {
                const v = parseFloat(openAmount);
                if (!openAmount) return null;
                if (v < 1000)
                  return <p className="text-xs text-destructive mt-1">❌ ຕ່ຳສຸດ 1,000 ກີບ (ໃບນ້ອຍສຸດ)</p>;
                if (v > 100_000_000)
                  return <p className="text-xs text-destructive mt-1">❌ ສູງສຸດ 100,000,000 ກີບ</p>;
                if (v < 10_000)
                  return <p className="text-xs text-yellow-600 mt-1">⚠️ ຈຳນວນນ້ອຍຫຼາຍ — ໝັ້ນໃຈບໍ່?</p>;
                return <p className="text-xs text-green-600 mt-1">✅ {Number(v).toLocaleString()} ກີບ</p>;
              })()}
            </div>
            <div>
              <label className="text-sm font-medium">ໝາຍເຫດ (ທາງເລືອກ)</label>
              <Textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} />
            </div>
          </div>
          <DialogFooter className="flex gap-2">
            <Button variant="ghost" onClick={() => { setDenomCounts({}); setCountType("open"); setDialog("count"); }}>
              ← ກັບໄປນັບ
            </Button>
            <Button
              onClick={() => {
                const amt = parseFloat(openAmount);
                if (isNaN(amt) || amt < 1000) return toast.error("ຈຳນວນເງິນຕ່ຳສຸດ 1,000 ກີບ");
                if (amt > 100_000_000) return toast.error("ຈຳນວນເງິນສູງສຸດ 100,000,000 ກີບ");
                openMut.mutate({ open_amount: Math.round(amt), note: note || undefined });
              }}
              disabled={openMut.isPending || !openAmount || parseFloat(openAmount) < 1000 || parseFloat(openAmount) > 100_000_000}
            >
              {openMut.isPending ? "ກຳລັງເປີດ..." : "✓ ເປີດ Shift"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Close Shift Dialog ── */}
      <Dialog open={dialog === "close"} onOpenChange={() => setDialog(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>ປິດ Shift</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div className="p-3 bg-muted rounded text-sm">ເງິນເປີດ: <strong>{fmt(selectedFloat?.open_amount)} ກີບ</strong></div>
            {balanceData && <div className="p-3 bg-blue-50 dark:bg-blue-950/30 rounded text-sm">ຍອດຄາດ: <strong>{fmt(balanceData.balance)} ກີບ</strong></div>}
            <div>
              <label className="text-sm font-medium">ຈຳນວນທີ່ນັບໄດ້ (ກີບ)</label>
              <Input type="number" min={0} value={closeAmount} onChange={(e) => setCloseAmount(e.target.value)} onWheel={(e) => e.currentTarget.blur()} placeholder="0" />
            </div>
            <div>
              <label className="text-sm font-medium">ໝາຍເຫດ (ທາງເລືອກ)</label>
              <Textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialog(null)}>ຍົກເລີກ</Button>
            <Button variant="destructive" onClick={() => { const amt = parseFloat(closeAmount); if (isNaN(amt)||amt<0) return toast.error("ຈຳນວນບໍ່ຖືກຕ້ອງ"); closeMut.mutate({ close_amount: amt, note: note || undefined }); }} disabled={closeMut.isPending}>
              {closeMut.isPending ? "ກຳລັງປິດ..." : "ປິດ Shift"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Transaction Dialog ── */}
      <Dialog open={dialog === "transaction"} onOpenChange={() => setDialog(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>{txnType === "in" ? "ເງິນເຂົ້າ Drawer" : "ເງິນອອກ Drawer"}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div>
              <label className="text-sm font-medium">ປະເພດ</label>
              <Select value={txnType} onValueChange={(v) => setTxnType(v as "in"|"out")}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="in">ເງິນເຂົ້າ (Cash In)</SelectItem>
                  <SelectItem value="out">ເງິນອອກ (Cash Out)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium">ຈຳນວນ (ກີບ)</label>
              <Input type="number" min={1} value={txnAmount} onChange={(e) => setTxnAmount(e.target.value)} onWheel={(e) => e.currentTarget.blur()} placeholder="0" />
            </div>
            <div>
              <label className="text-sm font-medium">ເຫດຜົນ</label>
              <Input value={txnReason} onChange={(e) => setTxnReason(e.target.value)} placeholder="ໝາຍເຫດ..." />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialog(null)}>ຍົກເລີກ</Button>
            <Button onClick={() => { const amt = parseFloat(txnAmount); if (!amt||amt<=0) return toast.error("ຈຳນວນບໍ່ຖືກຕ້ອງ"); txnMut.mutate({ txn_type: txnType, amount: amt, reason: txnReason || undefined }); }} disabled={txnMut.isPending}>
              ບັນທຶກ
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Topup Request Dialog ── */}
      <Dialog open={dialog === "topup"} onOpenChange={() => setDialog(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>ຂໍ Top-up ເງິນ</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div>
              <label className="text-sm font-medium">ຈຳນວນທີ່ຕ້ອງການ (ກີບ)</label>
              <Input type="number" min={1} value={topupAmount} onChange={(e) => setTopupAmount(e.target.value)} onWheel={(e) => e.currentTarget.blur()} placeholder="0" />
            </div>
            <div>
              <label className="text-sm font-medium">ເຫດຜົນ</label>
              <Input value={topupReason} onChange={(e) => setTopupReason(e.target.value)} placeholder="ເຫດຜົນ..." />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialog(null)}>ຍົກເລີກ</Button>
            <Button onClick={() => { const amt = parseFloat(topupAmount); if (!amt||amt<=0) return toast.error("ຈຳນວນບໍ່ຖືກຕ້ອງ"); topupMut.mutate({ requested_amount: amt, reason: topupReason || undefined }); }} disabled={topupMut.isPending}>
              ສົ່ງຄຳຂໍ
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Drop Dialog ── */}
      <Dialog open={dialog === "drop"} onOpenChange={() => setDialog(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Drop ເງິນເຂົ້າ Safe</DialogTitle></DialogHeader>
          <div className="space-y-3">
            {balanceData && <div className="p-3 bg-muted rounded text-sm">ຍອດໃນ drawer: <strong>{fmt(balanceData.balance)} ກີບ</strong></div>}
            <div>
              <label className="text-sm font-medium">ຈຳນວນທີ່ drop (ກີບ)</label>
              <Input type="number" min={1} value={dropAmount} onChange={(e) => setDropAmount(e.target.value)} onWheel={(e) => e.currentTarget.blur()} placeholder="0" />
            </div>
            <div>
              <label className="text-sm font-medium">ເຫດຜົນ</label>
              <Input value={dropReason} onChange={(e) => setDropReason(e.target.value)} placeholder="ເຫດຜົນ..." />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialog(null)}>ຍົກເລີກ</Button>
            <Button onClick={() => { const amt = parseFloat(dropAmount); if (!amt||amt<=0) return toast.error("ຈຳນວນບໍ່ຖືກຕ້ອງ"); dropMut.mutate({ amount: amt, reason: dropReason || undefined }); }} disabled={dropMut.isPending}>
              ຢືນຢັນ Drop
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Denomination Count Dialog ── */}
      <Dialog open={dialog === "count"} onOpenChange={() => setDialog(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {countType === "open" ? (
                <span className="flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold">1</span>
                  ນັບເງິນໃນກ່ອງ
                </span>
              ) : "ນັບເງິນ (ປິດ shift)"}
            </DialogTitle>
          </DialogHeader>

          {/* Step indicator (ສະເພາະ open flow) */}
          {countType === "open" && (
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span className="font-semibold text-primary">① ນັບກຸ້ມ</span>
              <span>→</span>
              <span>② ຢືນຢັນ & ເປີດ</span>
            </div>
          )}

          <div className="space-y-2">
            {/* ສະເພາະ manual trigger ຈາກໃນ shift ຈຶ່ງສະແດງ dropdown */}
            {countType === "close" && (
              <div>
                <label className="text-sm font-medium">ປະເພດການນັບ</label>
                <Select value={countType} onValueChange={(v) => setCountType(v as "open"|"close")}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="open">ເປີດ shift</SelectItem>
                    <SelectItem value="close">ປິດ shift</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {denominations.map((d) => (
                <div key={d.denomination_id} className="flex items-center gap-3">
                  <span className="w-24 text-sm font-medium text-right shrink-0">{d.label} ກີບ</span>
                  <Input
                    type="number" min={0}
                    className="w-20"
                    value={denomCounts[d.denomination_id] || ""}
                    onChange={(e) => setDenomCounts((prev) => ({ ...prev, [d.denomination_id]: e.target.value }))}
                    onWheel={(e) => e.currentTarget.blur()}
                    placeholder="0"
                  />
                  <span className="text-xs text-muted-foreground">
                    = {fmt((parseInt(denomCounts[d.denomination_id] || "0") || 0) * d.amount)}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-2 border-t flex justify-between font-bold text-base">
              <span>ລວມ</span>
              <span className={denomTotal > 0 ? "text-primary" : "text-muted-foreground"}>
                {fmt(denomTotal)} ກີບ
              </span>
            </div>
          </div>

          <DialogFooter className="flex gap-2">
            {countType === "open" ? (
              <>
                <Button variant="ghost" onClick={() => { setOpenAmount(""); setDialog("open"); }}>
                  ຂ້າມ
                </Button>
                <Button
                  onClick={() => {
                    handleCountSave("open");
                  }}
                  disabled={countMut.isPending || denomTotal === 0}
                >
                  {countMut.isPending ? "ກຳລັງໂຫຼດ..." : `ຕໍ່ໄປ → (${fmt(denomTotal)} ກີບ)`}
                </Button>
              </>
            ) : (
              <>
                <Button variant="outline" onClick={() => setDialog(null)}>ຍົກເລີກ</Button>
                <Button
                  onClick={() => {
                    handleCountSave(countType);
                  }}
                  disabled={countMut.isPending}
                >
                  ບັນທຶກ
                </Button>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Summary Dialog ── */}
      <Dialog open={dialog === "summary"} onOpenChange={() => setDialog(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>ລາຍງານ Shift #{selectedFloat?.float_id}</DialogTitle></DialogHeader>
          {summaryLoading ? (
            <p className="text-center py-6">ກຳລັງໂຫຼດ...</p>
          ) : summaryRes ? (() => {
            const s = summaryRes.summary || {};
            const diff = parseFloat(summaryRes.difference || s.difference || 0);
            return (
              <div className="space-y-3 text-sm">
                {/* ຍອດຂາຍ breakdown */}
                <div className="rounded-lg border p-3 space-y-2">
                  <p className="font-semibold text-muted-foreground uppercase text-xs">ຍອດຂາຍ</p>
                  <div className="flex justify-between"><span className="text-muted-foreground">ລວມທັງໝົດ</span><span className="font-semibold">{fmt(s.total_sales)} ກີບ</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">💵 ຂາຍສົດ</span><span className="font-medium text-green-600">{fmt(s.cash_sales)} ກີບ</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">💳 ຂາຍໂອນ</span><span className="font-medium text-blue-600">{fmt(s.transfer_sales)} ກີບ</span></div>
                  <div className="flex justify-between border-t pt-2"><span className="text-muted-foreground">ໃບຂາຍ</span><span>{s.total_bills} ລາຍ</span></div>
                </div>

                {/* ກ່ອງເງິນ */}
                <div className="rounded-lg border p-3 space-y-2">
                  <p className="font-semibold text-muted-foreground uppercase text-xs">ກ່ອງເງິນສົດ</p>
                  <div className="flex justify-between"><span className="text-muted-foreground">ກຸ້ມເປີດ</span><span>{fmt(summaryRes.open_amount)} ກີບ</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">+ ສົດຮັບ</span><span className="text-green-600">+{fmt(s.net_cash_in)} ກີບ</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">- ເງິນທອນ</span><span className="text-red-500">-{fmt(s.total_change_given)} ກີບ</span></div>
                  <div className="flex justify-between border-t pt-2 font-bold"><span>ຄາດວ່າໃນກ່ອງ</span><span>{fmt(s.expected_cash || summaryRes.expected_amount)} ກີບ</span></div>
                </div>

                {/* ການປິດ shift */}
                {summaryRes.close_amount != null && (
                  <div className={`rounded-lg border p-3 space-y-2 ${diff < 0 ? "border-red-300 bg-red-50 dark:bg-red-950/20" : "border-green-300 bg-green-50 dark:bg-green-950/20"}`}>
                    <p className="font-semibold text-muted-foreground uppercase text-xs">ການປິດ shift</p>
                    <div className="flex justify-between"><span className="text-muted-foreground">ນັບໄດ້</span><span className="font-semibold">{fmt(summaryRes.close_amount)} ກີບ</span></div>
                    <div className="flex justify-between border-t pt-2 font-bold">
                      <span>ຕ່າງ</span>
                      <span className={diff < 0 ? "text-red-600" : "text-green-600"}>
                        {diff >= 0 ? "+" : ""}{fmt(diff)} ກີບ {diff < 0 ? "❌ ຂາດ" : diff > 0 ? "✅ ເກີນ" : "✅"}
                      </span>
                    </div>
                  </div>
                )}

                <p className="text-xs text-muted-foreground">ເປີດ: {formatDate(summaryRes.opened_at)}{summaryRes.closed_at && ` · ປິດ: ${formatDate(summaryRes.closed_at)}`}</p>
              </div>
            );
          })() : null}
          <DialogFooter className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => selectedFloat && pdfApi.openPdf(pdfApi.shiftReport(selectedFloat.float_id))}>
              <Printer className="h-3 w-3 mr-1" /> PDF
            </Button>
            <Button variant="outline" onClick={() => setDialog(null)}>ປິດ</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Alert Config Dialog ── */}
      <Dialog open={dialog === "alertConfig"} onOpenChange={() => setDialog(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>ຕັ້ງຄ່າ Alert ເງິນ</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div>
              <label className="text-sm font-medium">ຈຳນວນຕ່ຳສຸດ (ກີບ)</label>
              <Input type="number" value={minAmount} onChange={(e) => setMinAmount(e.target.value)} placeholder="100000" />
            </div>
            <div>
              <label className="text-sm font-medium">ຈຳນວນສູງສຸດ (ກີບ)</label>
              <Input type="number" value={maxAmount} onChange={(e) => setMaxAmount(e.target.value)} placeholder="5000000" />
            </div>
            <div>
              <label className="text-sm font-medium">ຈຳນວນ Top-up threshold (ກີບ)</label>
              <Input type="number" value={topupThreshold} onChange={(e) => setTopupThreshold(e.target.value)} placeholder="200000" />
            </div>
            <div className="flex items-center gap-2">
              <input type="checkbox" id="tg" checked={notifyTelegram} onChange={(e) => setNotifyTelegram(e.target.checked)} />
              <label htmlFor="tg" className="text-sm">ແຈ້ງ Telegram</label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialog(null)}>ຍົກເລີກ</Button>
            <Button onClick={() => alertConfigMut.mutate({ min_amount: parseFloat(minAmount)||100000, max_amount: parseFloat(maxAmount)||5000000, topup_threshold: parseFloat(topupThreshold)||200000, notify_telegram: notifyTelegram?1:0 })} disabled={alertConfigMut.isPending}>
              ບັນທຶກ
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Topup Review Dialog ── */}
      <Dialog open={!!reviewTopup} onOpenChange={() => setReviewTopup(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>ຮັບຊາບຄຳຂໍ Top-up</DialogTitle></DialogHeader>
          {reviewTopup && (
            <div className="space-y-3">
              <div className="p-3 bg-muted rounded text-sm space-y-1">
                <p>ຜູ້ຂໍ: <strong>{reviewTopup.requester?.first_name} {reviewTopup.requester?.last_name}</strong></p>
                <p>ຈຳນວນ: <strong>{fmt(reviewTopup.requested_amount)} ກີບ</strong></p>
                <p>ເຫດຜົນ: {reviewTopup.reason || "-"}</p>
              </div>
              <div>
                <label className="text-sm font-medium">ຈຳນວນທີ່ອະນຸມັດ (ກີບ)</label>
                <Input type="number" value={reviewAmount} onChange={(e) => setReviewAmount(e.target.value)} />
              </div>
              <div>
                <label className="text-sm font-medium">ໝາຍເຫດ</label>
                <Input value={reviewNote} onChange={(e) => setReviewNote(e.target.value)} placeholder="ໝາຍເຫດ..." />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setReviewTopup(null)}>ຍົກເລີກ</Button>
            <Button variant="destructive" onClick={() => reviewTopup && rejectMut.mutate({ id: reviewTopup.topup_id, data: { note: reviewNote } })} disabled={rejectMut.isPending}>
              ປະຕິເສດ
            </Button>
            <Button onClick={() => reviewTopup && approveMut.mutate({ id: reviewTopup.topup_id, data: { approved_amount: parseFloat(reviewAmount)||undefined, note: reviewNote||undefined } })} disabled={approveMut.isPending}>
              ອະນຸມັດ
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
