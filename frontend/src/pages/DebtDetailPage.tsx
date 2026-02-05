import React from 'react';
import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getDebtById } from '../features/debts/api';
import Table from '../components/ui/Table';
import Spinner from '../components/ui/Spinner';
import EmptyState from '../components/ui/EmptyState';
import { formatCurrency, formatDateTime } from '../lib/format';

const DebtDetailPage: React.FC = () => {
  const { id } = useParams();

  const { data, isLoading } = useQuery({
    queryKey: ['debts', id],
    queryFn: async () => getDebtById(id!),
    enabled: Boolean(id)
  });

  if (isLoading) {
    return <Spinner />;
  }

  if (!data) {
    return <EmptyState title="Debt not found" description="Unable to load this debt record." />;
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h3 className="text-xl font-semibold">Debt for Sale #{data.saleId}</h3>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          Total: {formatCurrency(data.total)} • Paid: {formatCurrency(data.paid)}
        </p>
      </div>

      <Table>
        <thead className="bg-slate-100 text-xs uppercase text-slate-500 dark:bg-slate-800">
          <tr>
            <th className="px-4 py-3">Amount</th>
            <th className="px-4 py-3">Date</th>
          </tr>
        </thead>
        <tbody>
          {(data.payments ?? []).map((payment, index) => (
            <tr key={`${payment.date}-${index}`} className="border-t border-slate-200 dark:border-slate-800">
              <td className="px-4 py-3">{formatCurrency(payment.amount)}</td>
              <td className="px-4 py-3">{formatDateTime(payment.date)}</td>
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  );
};

export default DebtDetailPage;
