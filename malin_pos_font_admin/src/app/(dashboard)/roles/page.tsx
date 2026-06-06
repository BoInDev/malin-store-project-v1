"use client";
import { roleApi } from "@/api";
import { SimpleCrudPage } from "@/components/common/simple-crud-page";

export default function RolesPage() {
  return (
    <SimpleCrudPage
      title="ບົດບາດ"
      description="ຈັດການບົດບາດຜູ້ໃຊ້ (Admin, Manager, Sales, ...)"
      queryKey="roles"
      api={roleApi}
      idKey="role_id"
      nameKey="role_name"
      fieldLabel="ບົດບາດ"
      fieldPlaceholder="ເຊັ່ນ: Admin"
    />
  );
}