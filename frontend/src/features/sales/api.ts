import api from '../../api/axios';
import { SaleDto, SaleResultDto } from '../../types/api';

export const getSales = async () => (await api.get<SaleDto[]>('/api/Sales')).data;

export const getSaleById = async (id: string) => (await api.get<SaleDto>(`/api/Sales/${id}`)).data;

export const createSale = async (payload: {
  storeId: string;
  paymentType: 'Cash' | 'Debt' | 'Partial';
  paidAmount?: number;
  lines: Array<{ productId: string; productPackageId: string; quantity: number; unitPrice: number }>;
}) => (await api.post<SaleResultDto>('/api/Sales', payload)).data;
