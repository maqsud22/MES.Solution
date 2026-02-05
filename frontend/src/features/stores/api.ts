import api from '../../api/axios';
import { StoreDto } from '../../types/api';

export const getStores = async () => (await api.get<StoreDto[]>('/api/Stores')).data;

export const createStore = async (payload: Omit<StoreDto, 'id'>) => {
  await api.post('/api/Stores', payload);
};

export const updateStore = async (id: string, payload: Omit<StoreDto, 'id'>) => {
  await api.put(`/api/Stores/${id}`, payload);
};

export const deleteStore = async (id: string) => {
  await api.delete(`/api/Stores/${id}`);
};
