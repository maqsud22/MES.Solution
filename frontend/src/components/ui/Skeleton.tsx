import React from 'react';
import { classNames } from '../../lib/utils';

const Skeleton: React.FC<{ className?: string }> = ({ className }) => (
  <div className={classNames('h-4 w-full animate-pulse rounded bg-slate-200 dark:bg-slate-800', className)} />
);

export default Skeleton;
