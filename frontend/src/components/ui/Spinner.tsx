import React from 'react';

const Spinner: React.FC = () => (
  <div className="flex items-center justify-center py-6">
    <div className="h-6 w-6 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
  </div>
);

export default Spinner;
