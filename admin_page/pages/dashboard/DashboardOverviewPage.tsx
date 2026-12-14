/**
 * @file frontend/admin_page/pages/dashboard/DashboardOverviewPage.tsx
 * @description Dashboard tổng quan: Thao tác nhanh, bộ lọc thời gian, phân tách doanh thu/lợi nhuận và cảnh báo tồn kho.
 */

import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Boxes,
  Calendar,
  CheckCircle2,
  Layers,
  Package,
  Plus,
  RefreshCw,
  ShoppingBag,
  TrendingUp,
  Users,
  Wallet,
} from 'lucide-react';
import { DualBarChart, HorizontalShareList } from '../../components/charts/AdminCharts';
import {
  AdminPageHeader,
  DemoDataNotice,
  ErrorBanner,
  LoadingState,
  StatCard,
} from '../../components/common/AdminUi';
import { AdminThumbnail } from '../../components/common/AdminImageField';
import { PaginationBar } from '../../components/tables/DataTable';
import { useAdminAuth } from '../../hooks/useAdminAuth';
import { usePagination } from '../../hooks/usePagination';
import { adminFetch } from '../../services/apiClient';
import { formatCurrencyVND, formatNumberVN } from '../../utils/formatters';
import { FinanceAccountingPage } from '../finance/FinanceAccountingPage';

interface DashboardResponse {
  summary: {
    range: string;
    hasDemoData: boolean;
    hasCompleteCostData: boolean;
    missingCostItemCount: number;
    ordersCount: number;
    pendingOrdersCount: number;
    completedOrdersCount: number;
    cancelledOrdersCount: number;
    orderedRevenue: number;
    paidRevenue: number;
    unpaidRevenue: number;
    refundTotal: number;
    netRevenue: number;
    discountTotal: number;
    shippingCollected: number;
    estimatedNetProfit: number | null;
    profitMarginPercent: number | null;
  };
  todayRevenue: number;
  activeProductsCount: number;
  lowStockCount: number;
  outOfStockCount: number;
  totalCustomers: number;
  newCustomersInRange: number;
  avgOrderValue: number;
  conversionRatePercent: number | null;
  topProducts: {
    id: string;
    sku: string;
    name: string;
    brand: string;
    imageUrl?: string;
    price: number;
    salesCount: number;
    stockQuantity: number;
    estimatedRevenue: number;
  }[];
  topCategories: { id: string; name: string; revenue: number; count: number }[];
  revenueByBrand: { brand: string; revenue: number }[];
  chartSeries: {
    label: string;
    dateKey: string;
    orderedRevenue: number;
    paidRevenue: number;
    orderCount: number;
  }[];
  lowStockAlerts: {
    id: string;
    sku: string;
    name: string;
    imageUrl?: string;
    stockQuantity: number;
    minStockThreshold: number;
  }[];
}

const TIME_FILTERS = [
  { id: 'today', label: 'Hôm nay' },
  { id: 'yesterday', label: 'Hôm qua' },
  { id: '7d', label: '7 ngày' },
  { id: '30d', label: '30 ngày' },
  { id: 'this_month', label: 'Tháng này' },
  { id: 'last_month', label: 'Tháng trước' },
  { id: 'quarter', label: 'Quý này' },
  { id: 'year', label: 'Năm nay' },
  { id: 'custom', label: 'Tùy chọn' },
];

type DashboardTab = 'overview' | 'finance';

export const DashboardOverviewPage: React.FC<{
  onNavigate: (path: string) => void;
  onToast?: (type: 'success' | 'error', message: string) => void;
  initialTab?: DashboardTab;
}> = ({ onNavigate, onToast, initialTab = 'overview' }) => {
  const { canView } = useAdminAuth();
  const canViewOverview = canView('dashboard');
  const canViewFinance = canView('finance');

  const [activeTab, setActiveTab] = useState<DashboardTab>(
    initialTab === 'finance' && canViewFinance
      ? 'finance'
      : canViewOverview
      ? 'overview'
      : 'finance'
  );
  const [range, setRange] = useState('30d');
  const [customFrom, setCustomFrom] = useState('');
  const [customTo, setCustomTo] = useState('');
  const [data, setData] = useState<DashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const topProductsPagination = usePagination(data?.topProducts ?? []);
  const lowStockPagination = usePagination(data?.lowStockAlerts ?? []);

  useEffect(() => {
    topProductsPagination.setPage(1);
    lowStockPagination.setPage(1);
  }, [
    range,
    customFrom,
    customTo,
    topProductsPagination.setPage,
    lowStockPagination.setPage,
  ]);

  useEffect(() => {
    if (initialTab === 'finance' && canViewFinance) {
      setActiveTab('finance');
    } else if (initialTab === 'overview' && canViewOverview) {
      setActiveTab('overview');
    }
  }, [initialTab, canViewFinance, canViewOverview]);

  const loadDashboard = useCallback(async () => {
    if (!canViewOverview) return;
    setLoading(true);
    setError('');
    try {
      const qs = new URLSearchParams({ range });
      if (range === 'custom' && customFrom) qs.set('from', customFrom);
      if (range === 'custom' && customTo) qs.set('to', customTo);
      const res = await adminFetch<DashboardResponse>(`/dashboard?${qs.toString()}`);
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể tải dữ liệu tổng quan.');
    } finally {
      setLoading(false);
    }
  }, [range, customFrom, customTo, canViewOverview]);

  useEffect(() => {
    if (activeTab !== 'overview') return;
    if (range !== 'custom' || (customFrom && customTo)) {
      loadDashboard();
    }
  }, [activeTab, loadDashboard, range, customFrom, customTo]);

  return (
    <div className="space-y-4 sm:space-y-6">
      <AdminPageHeader
        title="Dashboard & Tài chính"
        subtitle="Theo dõi vận hành bán hàng, tồn kho và đối soát tài chính kế toán trong cùng một màn hình."
        actions={
          activeTab === 'overview' ? (
            <div className="flex w-full sm:w-auto flex-wrap items-center gap-1 sm:gap-1.5 rounded-xl border border-[#E2E8F0] bg-white p-1">
              {TIME_FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setRange(f.id)}
                  className={`whitespace-nowrap rounded-lg px-2 py-1 sm:px-2.5 sm:py-1.5 text-[11px] sm:text-xs font-medium transition-colors cursor-pointer ${
                    range === f.id
                      ? 'bg-[#0F172A] text-white'
                      : 'text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#0F172A]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
              <button
                type="button"
                onClick={loadDashboard}
                aria-label="Làm mới số liệu"
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#0F172A] cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : undefined
        }
      />

      {canViewOverview && canViewFinance && (
        <div className="flex w-full sm:inline-flex sm:w-auto overflow-x-auto no-scrollbar items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-white p-1 sm:p-1.5">
          <button
            type="button"
            onClick={() => setActiveTab('overview')}
            className={`whitespace-nowrap rounded-lg px-3 py-1.5 sm:px-4 sm:py-2 text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === 'overview'
                ? 'bg-[#0F172A] text-white'
                : 'text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#0F172A]'
            }`}
          >
            Tổng quan vận hành
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('finance')}
            className={`whitespace-nowrap rounded-lg px-3 py-1.5 sm:px-4 sm:py-2 text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === 'finance'
                ? 'bg-[#0F172A] text-white'
                : 'text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#0F172A]'
            }`}
          >
            Tài chính & Kế toán
          </button>
        </div>
      )}

      {activeTab === 'finance' && canViewFinance ? (
        <FinanceAccountingPage
          embedded
          onToast={onToast ?? (() => {})}
        />
      ) : (
        <>
          {/* Lối tắt thao tác hằng ngày */}
          <div className="grid grid-cols-1 gap-2.5 min-[420px]:grid-cols-2 sm:gap-3 lg:grid-cols-4">
        <button
          type="button"
          onClick={() => onNavigate('/admin/products')}
          className="flex items-center justify-between gap-2 rounded-xl border border-[#E2E8F0] bg-white px-3 py-2.5 sm:px-4 sm:py-3 text-left transition-colors hover:border-[#DC2626] cursor-pointer"
        >
          <div className="min-w-0">
            <div className="text-xs font-semibold text-[#0F172A]">Quản lý sản phẩm</div>
            <div className="mt-0.5 text-[11px] text-[#64748B]">
              Product Master · Danh mục · Thương hiệu
            </div>
          </div>
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#FEF2F2] text-[#DC2626]">
            <Plus className="h-4 w-4" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('/admin/merchandising')}
          className="flex items-center justify-between gap-2 rounded-xl border border-[#E2E8F0] bg-white px-3 py-2.5 sm:px-4 sm:py-3 text-left transition-colors hover:border-[#0F172A] cursor-pointer"
        >
          <div className="min-w-0">
            <div className="text-xs font-semibold text-[#0F172A]">Trưng bày trang chủ</div>
            <div className="mt-0.5 text-[11px] text-[#64748B]">
              Sắp xếp vị trí · Lịch chạy · Giám sát API
            </div>
          </div>
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F1F5F9] text-[#0F172A]">
            <Layers className="h-4 w-4" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('/admin/orders')}
          className="flex items-center justify-between gap-2 rounded-xl border border-[#E2E8F0] bg-white px-3 py-2.5 sm:px-4 sm:py-3 text-left transition-colors hover:border-[#0F172A] cursor-pointer"
        >
          <div className="min-w-0">
            <div className="text-xs font-semibold text-[#0F172A]">Xử lý đơn hàng</div>
            <div className="mt-0.5 text-[11px] text-[#64748B] tabular-nums">
              {data ? `${data.summary.pendingOrdersCount} đơn chờ xác nhận` : 'Theo dõi vận đơn'}
            </div>
          </div>
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#FFFBEB] text-[#B45309]">
            <ShoppingBag className="h-4 w-4" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('/admin/inventory')}
          className="flex items-center justify-between gap-2 rounded-xl border border-[#E2E8F0] bg-white px-3 py-2.5 sm:px-4 sm:py-3 text-left transition-colors hover:border-[#0F172A] cursor-pointer"
        >
          <div className="min-w-0">
            <div className="text-xs font-semibold text-[#0F172A]">Kiểm soát tồn kho</div>
            <div className="mt-0.5 text-[11px] text-[#64748B] tabular-nums">
              {data ? `${data.lowStockCount} sắp hết · ${data.outOfStockCount} hết hàng` : 'Nhập & điều chỉnh kho'}
            </div>
          </div>
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F0FDF4] text-[#15803D]">
            <ArrowRight className="h-4 w-4" />
          </span>
        </button>
      </div>

      {range === 'custom' && (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[#E2E8F0] bg-white p-3.5 text-xs">
          <Calendar className="h-4 w-4 text-[#DC2626]" />
          <label className="flex items-center gap-2 font-medium text-[#0F172A]">
            Từ ngày:
            <input
              type="date"
              value={customFrom}
              onChange={(e) => setCustomFrom(e.target.value)}
              className="rounded-lg border border-[#CBD5E1] px-2.5 py-1.5"
            />
          </label>
          <label className="flex items-center gap-2 font-medium text-[#0F172A]">
            Đến ngày:
            <input
              type="date"
              value={customTo}
              onChange={(e) => setCustomTo(e.target.value)}
              className="rounded-lg border border-[#CBD5E1] px-2.5 py-1.5"
            />
          </label>
        </div>
      )}

      {data?.summary.hasDemoData && (
        <DemoDataNotice message="Các đơn hàng, khách hàng và số liệu chi phí khởi tạo ban đầu là dữ liệu minh họa (demo). Danh mục sản phẩm được nạp trực tiếp từ catalog GPA hiện tại." />
      )}

      {error && <ErrorBanner message={error} onRetry={loadDashboard} />}
      {loading && !data && <LoadingState />}

      {data && (
        <>
          {/* Hàng KPI Tài chính tách bạch */}
          <div className="grid grid-cols-1 gap-2.5 sm:gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <StatCard
              label="Doanh thu đặt hàng (Kỳ lọc)"
              value={formatCurrencyVND(data.summary.orderedRevenue)}
              subText={`Hôm nay: ${formatCurrencyVND(data.todayRevenue)}`}
              tone="default"
              icon={<Wallet className="h-4 w-4" />}
            />
            <StatCard
              label="Doanh thu đã thanh toán"
              value={formatCurrencyVND(data.summary.paidRevenue)}
              subText={`Chờ thu / COD: ${formatCurrencyVND(data.summary.unpaidRevenue)}`}
              tone="green"
              icon={<CheckCircle2 className="h-4 w-4" />}
            />
            <StatCard
              label="Doanh thu thuần"
              value={formatCurrencyVND(data.summary.netRevenue)}
              subText={`Đã trừ hoàn tiền: ${formatCurrencyVND(data.summary.refundTotal)}`}
              tone="blue"
              icon={<TrendingUp className="h-4 w-4" />}
            />
            <StatCard
              label="Hoàn tiền & Giảm giá"
              value={formatCurrencyVND(data.summary.refundTotal + data.summary.discountTotal)}
              subText={`Hoàn: ${formatCurrencyVND(data.summary.refundTotal)} · Mã giảm: ${formatCurrencyVND(data.summary.discountTotal)}`}
              tone="amber"
            />
            <StatCard
              label="Lợi nhuận ước tính"
              value={
                data.summary.estimatedNetProfit !== null
                  ? formatCurrencyVND(data.summary.estimatedNetProfit)
                  : 'Chưa đủ giá vốn'
              }
              subText={
                data.summary.hasCompleteCostData
                  ? `Biên LN ước tính: ${data.summary.profitMarginPercent ?? 0}%`
                  : `Thiếu giá vốn ở ${data.summary.missingCostItemCount} dòng hàng`
              }
              tone={data.summary.estimatedNetProfit !== null ? 'green' : 'amber'}
            />
          </div>

          {/* Hàng KPI Vận hành đơn hàng, kho, khách hàng */}
          <div className="grid grid-cols-2 gap-2.5 sm:gap-4 md:grid-cols-3 xl:grid-cols-6">
            <StatCard
              label="Tổng đơn hàng"
              value={formatNumberVN(data.summary.ordersCount)}
              subText={`AOV: ${formatCurrencyVND(data.avgOrderValue)}`}
              icon={<ShoppingBag className="h-4 w-4" />}
            />
            <StatCard
              label="Đơn chờ xử lý"
              value={formatNumberVN(data.summary.pendingOrdersCount)}
              subText={`Hoàn thành: ${data.summary.completedOrdersCount} · Hủy: ${data.summary.cancelledOrdersCount}`}
              tone="amber"
            />
            <StatCard
              label="SP đang kinh doanh"
              value={formatNumberVN(data.activeProductsCount)}
              subText="Hiển thị trên storefront"
              icon={<Package className="h-4 w-4" />}
            />
            <StatCard
              label="Sắp hết / Hết hàng"
              value={`${data.lowStockCount} / ${data.outOfStockCount}`}
              subText="Cần nhập bổ sung kho"
              tone={data.outOfStockCount > 0 ? 'red' : 'default'}
              icon={<Boxes className="h-4 w-4" />}
            />
            <StatCard
              label="Khách hàng"
              value={formatNumberVN(data.totalCustomers)}
              subText={`Mới trong kỳ: +${data.newCustomersInRange}`}
              icon={<Users className="h-4 w-4" />}
            />
            <StatCard
              label="Tỷ lệ chuyển đổi"
              value={
                data.conversionRatePercent !== null
                  ? `${data.conversionRatePercent}%`
                  : 'Chưa kết nối GA4'
              }
              subText="Tích hợp tại mục Phân tích"
            />
          </div>

          {/* Biểu đồ doanh thu 7 ngày + Doanh thu theo thương hiệu */}
          <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <DualBarChart
                title="Doanh thu đặt hàng & Đã thanh toán (7 ngày gần nhất)"
                subtitle="Di chuột lên cột để xem giá trị chính xác"
                primaryLabel="Đặt hàng"
                secondaryLabel="Đã thanh toán"
                data={data.chartSeries.map((c) => ({
                  label: c.label,
                  primary: c.orderedRevenue,
                  secondary: c.paidRevenue,
                  countLabel: `${c.orderCount} đơn`,
                }))}
              />
            </div>

            <div className="lg:col-span-5">
              <HorizontalShareList
                title="Doanh thu ước tính theo Thương hiệu (Catalog)"
                subtitle="Tính trên giá bán × lượt bán ghi nhận"
                items={data.revenueByBrand.map((b) => ({
                  label: b.brand,
                  value: b.revenue,
                  formattedValue: formatCurrencyVND(b.revenue),
                }))}
              />
            </div>
          </div>

          {/* Top sản phẩm + Top danh mục + Cảnh báo kho */}
          <div className="grid grid-cols-1 gap-4 sm:gap-6 xl:grid-cols-12">
            <div className="xl:col-span-5 flex flex-col justify-between overflow-hidden rounded-xl border border-[#E2E8F0] bg-white">
              <div className="p-3.5 sm:p-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-[#0F172A]">Top sản phẩm bán chạy</h3>
                  <button
                    type="button"
                    onClick={() => onNavigate('/admin/products')}
                    className="text-xs font-medium text-[#DC2626] hover:underline cursor-pointer"
                  >
                    Xem tất cả →
                  </button>
                </div>
                <div className="mt-4 divide-y divide-[#F1F5F9]">
                  {topProductsPagination.pagedItems.map((p) => (
                    <div key={p.id} className="flex items-center justify-between gap-3 py-2.5 text-xs">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <AdminThumbnail src={p.imageUrl} alt={p.name} size="xs" />
                        <div className="min-w-0">
                          <div className="truncate font-semibold text-[#0F172A]">{p.name}</div>
                          <div className="text-[#64748B] tabular-nums">
                            <span className="font-mono">{p.sku}</span> · {p.brand} · Đã bán:{' '}
                            <strong className="text-[#0F172A]">{p.salesCount}</strong>
                          </div>
                        </div>
                      </div>
                      <div className="shrink-0 text-right font-semibold text-[#DC2626] tabular-nums">
                        {formatCurrencyVND(p.estimatedRevenue)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <PaginationBar
                compact
                page={topProductsPagination.page}
                pageSize={topProductsPagination.pageSize}
                totalItems={topProductsPagination.totalItems}
                onPageChange={topProductsPagination.setPage}
                unitLabel="sản phẩm"
              />
            </div>

            <div className="xl:col-span-4">
              <HorizontalShareList
                title="Top danh mục nổi bật"
                subtitle="Nhóm hàng có doanh số cao nhất"
                barColor="bg-[#0F172A]"
                items={data.topCategories.map((c) => ({
                  label: c.name,
                  value: c.revenue,
                  formattedValue: `${c.count} SP`,
                }))}
              />
            </div>

            <div className="xl:col-span-3 flex flex-col justify-between overflow-hidden rounded-xl border border-[#E2E8F0] bg-white">
              <div className="p-3.5 sm:p-5">
                <div className="flex items-center justify-between">
                  <h3 className="flex items-center gap-1.5 text-sm font-semibold text-[#0F172A]">
                    <AlertTriangle className="h-4 w-4 text-[#DC2626]" />
                    <span>Cảnh báo tồn kho</span>
                  </h3>
                  <button
                    type="button"
                    onClick={() => onNavigate('/admin/inventory')}
                    className="text-xs font-medium text-[#DC2626] hover:underline cursor-pointer"
                  >
                    Nhập kho
                  </button>
                </div>
                <div className="mt-4 divide-y divide-[#F1F5F9]">
                  {data.lowStockAlerts.length === 0 ? (
                    <p className="py-4 text-xs text-[#64748B]">Kho hàng ổn định.</p>
                  ) : (
                    lowStockPagination.pagedItems.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-2 py-2.5 text-xs"
                      >
                        <div className="flex min-w-0 items-center gap-2">
                          <AdminThumbnail src={item.imageUrl} alt={item.name} size="xs" />
                          <div className="min-w-0">
                            <div className="truncate font-medium text-[#0F172A]">{item.name}</div>
                            <div className="font-mono text-[11px] text-[#64748B]">{item.sku}</div>
                          </div>
                        </div>
                        <span
                          className={`shrink-0 text-xs font-semibold tabular-nums ${
                            item.stockQuantity === 0 ? 'text-[#DC2626]' : 'text-[#B45309]'
                          }`}
                        >
                          Tồn: {item.stockQuantity}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
              <PaginationBar
                compact
                page={lowStockPagination.page}
                pageSize={lowStockPagination.pageSize}
                totalItems={lowStockPagination.totalItems}
                onPageChange={lowStockPagination.setPage}
                unitLabel="cảnh báo"
              />
            </div>
          </div>
        </>
      )}
        </>
      )}
    </div>
  );
};
