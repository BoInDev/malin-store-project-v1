"use client";

import { Check, Clock, X } from "lucide-react";
import { formatDate } from "@/lib/utils";
import type { PurchaseStatusLog, PurchaseStatus } from "@/types/purchase";

const STEP_ORDER: PurchaseStatus[] = [
  "draft",
  "pending",
  "approved",
  "ordered",
  "partial",
  "received",
  "closed",
];

const STEP_LABELS: Record<string, string> = {
  draft: "ຮ່າງ",
  pending: "ລໍຖ້າອະນຸມັດ",
  approved: "ອະນຸມັດ",
  ordered: "ສັ່ງຊື້",
  partial: "ຮັບບາງສ່ວນ",
  received: "ຮັບຄົບ",
  closed: "ປິດ",
  cancelled: "ຍົກເລີກ",
};

interface StatusTimelineProps {
  currentStatus: PurchaseStatus;
  logs?: PurchaseStatusLog[];
}

export function StatusTimeline({ currentStatus, logs = [] }: StatusTimelineProps) {
  const isCancelled = currentStatus === "cancelled";

  const getStepState = (step: PurchaseStatus) => {
    if (isCancelled) return "cancelled";
    const currentIdx = STEP_ORDER.indexOf(currentStatus);
    const stepIdx = STEP_ORDER.indexOf(step);
    if (stepIdx < currentIdx) return "done";
    if (stepIdx === currentIdx) return "active";
    return "pending";
  };

  const getLogForStep = (step: PurchaseStatus) =>
    logs.find((l) => l.new_status === step);

  const steps = isCancelled
    ? [...STEP_ORDER.slice(0, STEP_ORDER.indexOf("closed")), "cancelled" as PurchaseStatus]
    : STEP_ORDER;

  return (
    <div className="flex items-start gap-0 overflow-x-auto pb-2">
      {steps.map((step, i) => {
        const state = getStepState(step);
        const log = getLogForStep(step);
        const isLast = i === steps.length - 1;

        return (
          <div key={step} className="flex items-start flex-shrink-0">
            <div className="flex flex-col items-center">
              {/* Circle */}
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center border-2 text-sm font-medium transition-all
                  ${state === "done" ? "bg-green-500 border-green-500 text-white" : ""}
                  ${state === "active" ? "bg-blue-500 border-blue-500 text-white" : ""}
                  ${state === "pending" ? "bg-white border-gray-300 text-gray-400" : ""}
                  ${state === "cancelled" ? "bg-red-100 border-red-400 text-red-600" : ""}
                `}
              >
                {state === "done" && <Check className="w-4 h-4" />}
                {state === "active" && <Clock className="w-4 h-4" />}
                {state === "pending" && <span>{i + 1}</span>}
                {state === "cancelled" && <X className="w-4 h-4" />}
              </div>
              {/* Label */}
              <div className="mt-1 text-center min-w-[64px]">
                <p
                  className={`text-xs font-medium whitespace-nowrap
                    ${state === "done" ? "text-green-600" : ""}
                    ${state === "active" ? "text-blue-600" : ""}
                    ${state === "pending" ? "text-gray-400" : ""}
                    ${state === "cancelled" ? "text-red-500" : ""}
                  `}
                >
                  {STEP_LABELS[step]}
                </p>
                {log?.created_at && (
                  <p className="text-[10px] text-gray-400 whitespace-nowrap">
                    {formatDate(log.created_at, "short")}
                  </p>
                )}
                {log?.changer && (
                  <p className="text-[10px] text-gray-400 whitespace-nowrap">
                    {log.changer.first_name}
                  </p>
                )}
              </div>
            </div>
            {/* Connector */}
            {!isLast && (
              <div
                className={`h-0.5 w-8 mt-4 flex-shrink-0
                  ${state === "done" ? "bg-green-400" : "bg-gray-200"}
                `}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
