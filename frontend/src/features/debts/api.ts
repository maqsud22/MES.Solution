import api from '../../api/axios';
import { DebtDto } from '../../types/api';

export const getDebts = async () => (await api.get<DebtDto[]>('/api/Debts')).data;

export const getDebtById = async (id: string) => (await api.get<DebtDto>(`/api/Debts/${id}`)).data;

export const payDebt = async (payload: { debtId: string; amount: number }) => {
  await api.post('/api/Debts/pay', payload);
};
