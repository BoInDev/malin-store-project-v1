"use client";

import { useState, useRef, useEffect } from "react";
import { Search, X, UserPlus, Users } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { membershipApi } from "@/api";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useDebounce } from "@/hooks/use-debounce";
import { formatCurrency } from "@/lib/utils";

interface CustomerSearchProps {
  selectedCustomer: any | null;
  onSelect: (customer: any | null) => void;
  onQuickRegister?: (phone: string) => void;
}

const TIER_COLOR: Record<string, string> = {
  Bronze:   "text-amber-700 bg-amber-50",
  Silver:   "text-slate-500 bg-slate-100",
  Gold:     "text-yellow-600 bg-yellow-50",
  Platinum: "text-purple-600 bg-purple-50",
};

export function CustomerSearch({ selectedCustomer, onSelect, onQuickRegister }: CustomerSearchProps) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const debouncedQ = useDebounce(query, 300);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const { data: results } = useQuery({
    queryKey: ["customer-search", debouncedQ],
    queryFn: () => membershipApi.search(debouncedQ).then((r) => r.data.data as any[]),
    enabled: debouncedQ.length >= 1,
  });

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleSelect = (customer: any) => {
    onSelect(customer);
    setQuery("");
    setOpen(false);
  };

  const handleClear = () => {
    onSelect(null);
    setQuery("");
  };

  // Already selected — show card
  if (selectedCustomer) {
    const tier = selectedCustomer.tier;
    return (
      <div className="flex items-center justify-between rounded-lg border bg-muted/30 px-3 py-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-lg">{tier?.tier_icon || "👤"}</span>
          <div className="min-w-0">
            <p className="font-medium text-sm truncate">
              {selectedCustomer.first_name} {selectedCustomer.last_name}
            </p>
            <p className="text-xs text-muted-foreground">{selectedCustomer.phone_number} · {selectedCustomer.points} pts</p>
          </div>
          {tier && (
            <span className={`ml-1 rounded-full px-2 py-0.5 text-xs font-semibold ${TIER_COLOR[tier.tier_name] || ""}`}>
              {tier.tier_icon} {tier.tier_name}
            </span>
          )}
        </div>
        <Button size="icon" variant="ghost" className="h-7 w-7 shrink-0" onClick={handleClear}>
          <X className="h-4 w-4" />
        </Button>
      </div>
    );
  }

  return (
    <div ref={wrapperRef} className="relative">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="ຄົ້ນຫາລູກຄ້າ (ຊື່ / ເບີໂທ)..."
          value={query}
          onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          className="pl-9"
        />
      </div>

      {open && (
        <div className="absolute z-50 mt-1 w-full rounded-lg border bg-background shadow-lg">
          {/* Walk-in always first */}
          <button
            onClick={() => { onSelect(null); setOpen(false); setQuery(""); }}
            className="flex w-full items-center gap-2 px-3 py-2.5 text-sm hover:bg-accent border-b"
          >
            <Users className="h-4 w-4 text-muted-foreground" />
            <span className="text-muted-foreground">ລູກຄ້າທົ່ວໄປ (ບໍ່ສະສົມ points)</span>
          </button>

          {/* Search results */}
          {results && results.length > 0 ? (
            results.map((c: any) => (
              <button
                key={c.customer_id}
                onClick={() => handleSelect(c)}
                className="flex w-full items-center justify-between px-3 py-2.5 hover:bg-accent text-left"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span>{c.tier?.tier_icon || "👤"}</span>
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">
                      {c.first_name} {c.last_name}
                    </p>
                    <p className="text-xs text-muted-foreground">{c.phone_number}</p>
                  </div>
                </div>
                <div className="text-right shrink-0 ml-2">
                  <p className="text-xs font-semibold text-primary">{c.points} pts</p>
                  {c.tier && (
                    <span className={`text-xs rounded-full px-1.5 py-0.5 ${TIER_COLOR[c.tier.tier_name] || ""}`}>
                      {c.tier.tier_name}
                    </span>
                  )}
                </div>
              </button>
            ))
          ) : debouncedQ.length >= 1 ? (
            <div className="p-3 text-center text-sm text-muted-foreground">
              ບໍ່ພົບ "{debouncedQ}"
            </div>
          ) : null}

          {/* Quick register */}
          {debouncedQ.length >= 3 && onQuickRegister && (
            <button
              onClick={() => { onQuickRegister(query); setOpen(false); }}
              className="flex w-full items-center gap-2 px-3 py-2.5 text-sm text-primary hover:bg-primary/5 border-t"
            >
              <UserPlus className="h-4 w-4" />
              ລົງທະບຽນໄວ "{query}"
            </button>
          )}
        </div>
      )}
    </div>
  );
}
