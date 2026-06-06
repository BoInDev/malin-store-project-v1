"use client";
import { departApi } from "@/api";
import { SimpleCrudPage } from "@/components/common/simple-crud-page";

export default function DepartsPage() {
  return (
    <SimpleCrudPage
      title="ພະແນກ"
      description="ຈັດການພະແນກຂອງບໍລິສັດ"
      queryKey="departs"
      api={departApi}
      idKey="depart_id"
      nameKey="depart_name"
      fieldLabel="ພະແນກ"
      fieldPlaceholder="ເຊັ່ນ: IT, ການເງິນ"
    />
  );
}