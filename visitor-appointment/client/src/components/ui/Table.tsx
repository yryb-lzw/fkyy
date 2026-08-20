import React from 'react';

interface TableProps {
  className?: string;
  children: React.ReactNode;
}

export const Table: React.FC<TableProps> = ({ className = '', children }) => (
  <div className={`w-full overflow-x-auto ${className}`}>
    <table className="w-full text-sm text-left">{children}</table>
  </div>
);

interface TableHeaderProps {
  children: React.ReactNode;
}

export const TableHeader: React.FC<TableHeaderProps> = ({ children }) => (
  <thead className="text-xs text-gray-500 uppercase bg-gray-50 border-b border-gray-200">
    {children}
  </thead>
);

interface TableRowProps {
  className?: string;
  children: React.ReactNode;
}

export const TableRow: React.FC<TableRowProps> = ({ className = '', children }) => (
  <tr className={`border-b border-gray-100 hover:bg-gray-50 transition-colors ${className}`}>{children}</tr>
);

interface TableHeadProps {
  className?: string;
  children: React.ReactNode;
}

export const TableHead: React.FC<TableHeadProps> = ({ className = '', children }) => (
  <th className={`px-4 py-3 font-medium whitespace-nowrap ${className}`}>{children}</th>
);

interface TableBodyProps {
  children: React.ReactNode;
}

export const TableBody: React.FC<TableBodyProps> = ({ children }) => <tbody className="divide-y divide-gray-100">{children}</tbody>;

interface TableCellProps {
  className?: string;
  children: React.ReactNode;
}

export const TableCell: React.FC<TableCellProps> = ({ className = '', children }) => (
  <td className={`px-4 py-3 text-gray-700 ${className}`}>{children}</td>
);

interface EmptyStateProps {
  message?: string;
  colSpan?: number;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ message = '暂无数据', colSpan = 10 }) => (
  <tr>
    <td colSpan={colSpan} className="px-4 py-12 text-center text-gray-400">
      <div className="flex flex-col items-center gap-2">
        <svg className="w-12 h-12 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
        </svg>
        <span>{message}</span>
      </div>
    </td>
  </tr>
);
