"use client";
import { positionApi } from "@/api";
import { SimpleCrudPage } from "@/components/common/simple-crud-page";

export default function PositionsPage() {
  return (
    <SimpleCrudPage
      title="ຕຳແໜ່ງ"
      description="ຈັດການຕຳແໜ່ງພະນັກງານ"
      queryKey="positions"
      api={positionApi}
      idKey="position_id"
      nameKey="position_name"
      fieldLabel="ຕຳແໜ່ງ"
      fieldPlaceholder="ເຊັ່ນ: ຫົວໜ້າ"
    />
  );
}