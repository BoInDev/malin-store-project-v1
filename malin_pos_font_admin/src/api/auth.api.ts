import axios from "./axios";

export interface LoginPayload {
  phone_number: string;
  password: string;
  user_type?: "employee" | "customer";
}

export interface RegisterCustomerPayload {
  first_name: string;
  last_name: string;
  phone_number: string;
  password: string;
  confirm_password: string;
}

export const authApi = {
  login: (data: LoginPayload) => axios.post("/auth/login", data),
  registerCustomer: (data: RegisterCustomerPayload) =>
    axios.post("/auth/register/customer", data),
  registerEmployee: (data: any) => axios.post("/auth/register/employee", data),
  logout: () => axios.post("/auth/logout"),
  refreshToken: () => axios.post("/auth/refresh-token"),
  getMe: () => axios.get("/auth/me"),
  changePassword: (data: { old_password: string; new_password: string; confirm_password: string }) =>
    axios.put("/auth/change-password", data),
};
