import axios from "./axios";

export const authApi = {
  login: (data: { phone_number: string; password: string }) =>
    axios.post("/auth/login", { ...data, user_type: "customer" }),
  register: (data: any) => axios.post("/auth/register/customer", data),
  logout: () => axios.post("/auth/logout"),
  getMe: () => axios.get("/auth/me"),
  changePassword: (data: any) => axios.put("/auth/change-password", data),
};

export const productApi = {
  getAll: (params?: any) => axios.get("/public/products", { params }),
  getById: (id: number) => axios.get(`/public/products/${id}`),
  getByBarcode: (barcode: string) => axios.get(`/public/products/barcode/${barcode}`),
};

export const categoryApi = {
  getAll: (params?: any) => axios.get("/public/categories", { params }),
};

export const customerApi = {
  getMe: () => axios.get("/customerOrder/me"),
  updateMe: (data: FormData) =>
    axios.put("/customerOrder/me", data, { headers: { "Content-Type": "multipart/form-data" } }),
  changePassword: (data: any) => axios.put("/customerOrder/me/change-password", data),
  getStats: () => axios.get("/customerOrder/me/stats"),
  getPointsHistory: () => axios.get("/customerOrder/me/points"),
};

export const saleApi = {
  getMyOrders: (params?: any) => axios.get("/customerOrder/orders", { params }),
  getById: (id: number) => axios.get(`/customerOrder/orders/${id}`),
  create: (data: any) => axios.post("/customerOrder/orders", data),
  cancel: (id: number, data?: { reason?: string; bank_name?: string; account_number?: string; account_name?: string }) =>
    axios.put(`/customerOrder/orders/${id}/cancel`, data),
  uploadSlip: (id: number, file: File) => {
    const form = new FormData();
    form.append("slip", file);
    return axios.post(`/customerOrder/orders/${id}/slip`, form, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
};

export const branchApi = {
  getAll: (params?: any) => axios.get("/public/branches", { params }),
};