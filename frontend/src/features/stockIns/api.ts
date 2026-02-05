import api from '../../api/axios';
import { StockInDto } from '../../types/api';

export const getStockIns = async () => (await api.get<StockInDto[]>('/api/StockIns')).data;

export const createStockIn = async (payload: Omit<StockInDto, 'id' | 'productName' | 'packageName'>) => {
  await api.post('/api/StockIns', payload);
};

export const updateStockIn = async (
  id: string,
  payload: Omit<StockInDto, 'id' | 'productName' | 'packageName'>
) => {
  await api.put(`/api/StockIns/${id}`, payload);
};

export const deleteStockIn = async (id: string) => {
  await api.delete(`/api/StockIns/${id}`);
};
