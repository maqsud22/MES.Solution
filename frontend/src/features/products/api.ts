import api from '../../api/axios';
import { ProductDto } from '../../types/api';

export const getProducts = async () => (await api.get<ProductDto[]>('/api/Products')).data;

export const createProduct = async (payload: Omit<ProductDto, 'id' | 'createdAt'>) => {
  await api.post('/api/Products', payload);
};

export const updateProduct = async (id: string, payload: Omit<ProductDto, 'id' | 'createdAt'>) => {
  await api.put(`/api/Products/${id}`, payload);
};

export const deleteProduct = async (id: string) => {
  await api.delete(`/api/Products/${id}`);
};
