/**
 * @file frontend/admin_page/components/tables/DataTable.tsx
 * @description Bảng dữ liệu chuẩn công nghiệp: tiêu đề cố định, chọn hàng loạt, phân trang rõ ràng, responsive.
 */

import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { EmptyState } from '../common/AdminUi';

export interface DataTableColumn<T> {
  key: string;
  header: string;
  align?: 'left' | 'right' | 'center';
  render: (row: T) => React.ReactNode;
}

interface DataTableProps<T extends { id: string }> {
  rows: T[];
  columns: DataTableColumn<T>[];
  page: number;
  pageSize: number;
  totalItems: number;
  onPageChange: (nextPage: number) => void;
  selectedIds?: string[];
  onToggleSelect?: (id: string) => void;
  onToggleSelectAll?: () => void;
  emptyTitle?: string;
  emptySubtitle?: string;
}

export function DataTable<T extends { id: string }>({
  rows,
  columns,
  page,
  pageSize,
  totalItems,
  onPageChange,
  selectedIds,
  onToggleSelect,
  onToggleSelectAll,
  emptyTitle = 'Không có dữ liệu phù hợp',
  emptySubtitle = 'Thử điều chỉnh từ khóa tìm kiếm hoặc bộ lọc hiện tại.',
}: DataTableProps<T>) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const selectable = Boolean(selectedIds && onToggleSelect && onToggleSelectAll);
  const allOnPageSelected =
    selectable && rows.length > 0 && rows.every((r) => selectedIds!.includes(r.id));

  if (rows.length === 0) {
    return <EmptyState title={emptyTitle} subtitle={emptySubtitle} />;
  }

  return (
    <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-[#E2E8F0] text-left text-sm">
          <thead className="sticky top-0 z-10 bg-[#F8FAFC] text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
            <tr>
              {selectable && (
                <th className="w-10 px-4 py-3">
                  <input
                    type="checkbox"
                    aria-label="Chọn tất cả dòng trên trang"
                    checked={allOnPageSelected}
                    onChange={onToggleSelectAll}
                    className="h-4 w-4 rounded border-[#CBD5E1] accent-[#DC2626] cursor-pointer"
                  />
                </th>
              )}
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={`px-4 py-3 whitespace-nowrap ${
                    col.align === 'right'
                      ? 'text-right'
                      : col.align === 'center'
                        ? 'text-center'
                        : 'text-left'
                  }`}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F1F5F9] bg-white">
            {rows.map((row) => {
              const isSelected = selectable && selectedIds!.includes(row.id);
              return (
                <tr
                  key={row.id}
                  className={`transition-colors hover:bg-[#F8FAFC] ${
                    isSelected ? 'bg-[#FEF2F2]/60' : ''
                  }`}
                >
                  {selectable && (
                    <td className="px-4 py-3.5 align-middle">
                      <input
                        type="checkbox"
                        aria-label={`Chọn dòng ${row.id}`}
                        checked={isSelected}
                        onChange={() => onToggleSelect!(row.id)}
                        className="h-4 w-4 rounded border-[#CBD5E1] accent-[#DC2626] cursor-pointer"
                      />
                    </td>
                  )}
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={`px-4 py-3.5 align-middle ${
                        col.align === 'right'
                          ? 'text-right'
                          : col.align === 'center'
                            ? 'text-center'
                            : 'text-left'
                      }`}
                    >
                      {col.render(row)}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Thanh phân trang */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 text-xs text-[#64748B]">
        <span className="tabular-nums">
          Hiển thị {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, totalItems)} trên{' '}
          <strong className="text-[#0F172A]">{totalItems}</strong> bản ghi
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
            aria-label="Trang trước"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#CBD5E1] bg-white text-[#0F172A] hover:bg-[#F1F5F9] disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="px-2.5 font-medium text-[#0F172A] tabular-nums">
            Trang {page} / {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
            aria-label="Trang sau"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#CBD5E1] bg-white text-[#0F172A] hover:bg-[#F1F5F9] disabled:opacity-40 cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
