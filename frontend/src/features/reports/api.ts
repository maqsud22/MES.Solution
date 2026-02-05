import api from '../../api/axios';
import { DailyReportDto, MonthlyReportDto, ProductReportDto, StockReportDto } from '../../types/api';

export const getDailyReport = async (date: string) =>
  (await api.get<DailyReportDto>(`/api/Reports/daily?date=${date}`)).data;

export const getMonthlyReport = async (date: string) =>
  (await api.get<MonthlyReportDto>(`/api/Reports/monthly?date=${date}`)).data;

export const getStockReport = async () => (await api.get<StockReportDto[]>('/api/Reports/stock')).data;

export const getProductReport = async (id: string) =>
  (await api.get<ProductReportDto>(`/api/Reports/product/${id}`)).data;
