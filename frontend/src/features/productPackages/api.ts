import api from '../../api/axios';
import { ProductPackageDto } from '../../types/api';

export const getProductPackages = async () => (await api.get<ProductPackageDto[]>('/api/ProductPackages')).data;

export const createProductPackage = async (payload: Omit<ProductPackageDto, 'id' | 'productName'>) => {
  await api.post('/api/ProductPackages', payload);
};

export const updateProductPackage = async (
  id: string,
  payload: Omit<ProductPackageDto, 'id' | 'productName'>
) => {
  await api.put(`/api/ProductPackages/${id}`, payload);
};

export const deleteProductPackage = async (id: string) => {
  await api.delete(`/api/ProductPackages/${id}`);
};
