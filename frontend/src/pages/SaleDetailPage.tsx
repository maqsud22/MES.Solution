import React from 'react';
import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getSaleById } from '../features/sales/api';
import Table from '../components/ui/Table';
import Spinner from '../components/ui/Spinner';
import EmptyState from '../components/ui/EmptyState';
import { formatCurrency, formatDateTime } from '../lib/format';

const SaleDetailPage: React.FC = () => {
  const { id } = useParams();

  const { data, isLoading } = useQuery({
    queryKey: ['sales', id],
    queryFn: async () => getSaleById(id!),
    enabled: Boolean(id)
  });

  if (isLoading) {
    return <Spinner />;
  }

  if (!data) {
    return <EmptyState title="Sale not found" description="The requested sale could not be loaded." />;
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h3 className="text-xl font-semibold">Sale #{data.id}</h3>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          Created {formatDateTime(data.createdAt)} • Payment: {data.paymentType}
        </p>
        <p className="mt-3 text-sm">Total: {formatCurrency(data.totalAmount)}</p>
      </div>

      <Table>
        <thead className="bg-slate-100 text-xs uppercase text-slate-500 dark:bg-slate-800">
          <tr>
            <th className="px-4 py-3">Product</th>
            <th className="px-4 py-3">Package</th>
            <th className="px-4 py-3">Qty</th>
            <th className="px-4 py-3">Unit Price</th>
            <th className="px-4 py-3">Line Total</th>
          </tr>
        </thead>
        <tbody>
          {(data.lines ?? []).map((line, index) => (
            <tr key={`${line.productId}-${index}`} className="border-t border-slate-200 dark:border-slate-800">
              <td className="px-4 py-3 font-medium">{line.productName ?? '-'}</td>
              <td className="px-4 py-3">{line.packageName ?? '-'}</td>
              <td className="px-4 py-3">{line.quantity}</td>
              <td className="px-4 py-3">{formatCurrency(line.unitPrice)}</td>
              <td className="px-4 py-3">{formatCurrency(line.lineTotal ?? line.quantity * line.unitPrice)}</td>
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  );
};

export default SaleDetailPage;
