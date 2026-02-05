export type ApiId = string;

export interface ProductDto {
  id: ApiId;
  name: string;
  unitType: 'Piece' | 'Kg' | 'Liter';
  defaultSellPrice: number;
  createdAt?: string;
}

export interface ProductPackageDto {
  id: ApiId;
  name: string;
  multiplier: number;
  productId: ApiId;
  productName?: string;
}

export interface StockInDto {
  id: ApiId;
  productId: ApiId;
  productName?: string;
  productPackageId: ApiId;
  packageName?: string;
  quantity: number;
  costPrice: number;
  date: string;
}

export interface StoreDto {
  id: ApiId;
  name: string;
  phone?: string;
  isActive: boolean;
}

export interface SaleLineDto {
  productId: ApiId;
  productName?: string;
  productPackageId: ApiId;
  packageName?: string;
  quantity: number;
  unitPrice: number;
  lineTotal?: number;
}

export interface SaleDto {
  id: ApiId;
  storeId: ApiId;
  storeName?: string;
  paymentType: 'Cash' | 'Debt' | 'Partial';
  totalAmount: number;
  paidAmount?: number;
  createdAt?: string;
  lines?: SaleLineDto[];
}

export interface SaleResultDto {
  saleId: ApiId;
  totalAmount: number;
  paidAmount: number;
  debtAmount: number;
  message?: string;
}

export interface DebtDto {
  id: ApiId;
  saleId: ApiId;
  total: number;
  paid: number;
  isClosed: boolean;
  payments?: DebtPaymentDto[];
}

export interface DebtPaymentDto {
  amount: number;
  date: string;
}

export interface DailyReportDto {
  totalSales: number;
  cashSales: number;
  debtSales: number;
  partialSales: number;
  debtPayments: number;
  saleCount: number;
}

export interface MonthlyReportDto {
  totalSales: number;
  cashSales: number;
  debtSales: number;
  partialSales: number;
  debtPayments: number;
  saleCount: number;
}

export interface StockReportDto {
  productId: ApiId;
  productName: string;
  incomingBaseQty: number;
  soldBaseQty: number;
  inStockBaseQty: number;
}

export interface ProductReportDto {
  productId: ApiId;
  productName: string;
  totalSoldQty: number;
  totalRevenue: number;
}

export interface AuthResponse {
  token: string;
  role?: 'Admin' | 'Operator';
}
