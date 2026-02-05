import React from 'react';
import { classNames } from '../../lib/utils';

const Table: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => (
  <div className={classNames('overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900', className)}>
    <table className="w-full text-left text-sm">{children}</table>
  </div>
);

export default Table;
