/**
 * @file frontend/admin_page/AdminApp.tsx
 * @description Điểm vào gốc của toàn bộ Hệ thống Quản trị Admin GPA Tools (/admin/*).
 */

import React, { useCallback, useEffect, useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import { LoadingState, ToastBanner } from './components/common/AdminUi';
import { AdminAuthProvider, useAdminAuth } from './hooks/useAdminAuth';
import { useAdminNavigation } from './hooks/useAdminNavigation';
import { AdminLayout } from './layouts/AdminLayout';
import { AnalyticsTrafficPage } from './pages/analytics/AnalyticsTrafficPage';
import { AdminLoginPage } from './pages/auth/AdminLoginPage';
import { BrandsPage } from './pages/brands/BrandsPage';
import { CategoriesPage } from './pages/categories/CategoriesPage';
import { ContentManagementPage } from './pages/content/ContentManagementPage';
import { CustomersPage } from './pages/customers/CustomersPage';
import { DashboardOverviewPage } from './pages/dashboard/DashboardOverviewPage';
import { InventoryPage } from './pages/inventory/InventoryPage';
import { MerchandisingPage } from './pages/merchandising/MerchandisingPage';
import { OrdersPage } from './pages/orders/OrdersPage';
import { ProductsPage } from './pages/products/ProductsPage';
import { PromotionsPage } from './pages/promotions/PromotionsPage';
import { ReportsCenterPage } from './pages/reports/ReportsCenterPage';
import { SeoManagementPage } from './pages/seo/SeoManagementPage';
import { SettingsPage } from './pages/settings/SettingsPage';
import { ADMIN_ROUTES } from './routes/adminRoutes';
import { adminFetch } from './services/apiClient';

interface BellAlert {
  title: string;
  detail: string;
  path: string;
}

const AdminShell: React.FC = () => {
  const { user, loading, canView } = useAdminAuth();
  const { currentRoute, navigate, navigateToStorefront } = useAdminNavigation();
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [alerts, setAlerts] = useState<BellAlert[]>([]);

  const showToast = useCallback((type: 'success' | 'error', message: string) => {
    setToast({ type, message });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Nạp cảnh báo vận hành cho chuông thông báo trên Header
  useEffect(() => {
    if (!user || !canView('dashboard')) {
      setAlerts([]);
      return;
    }
    let cancelled = false;
    adminFetch<{
      summary: { pendingOrdersCount: number };
      lowStockCount: number;
      outOfStockCount: number;
    }>('/dashboard?range=30d')
      .then((res) => {
        if (cancelled) return;
        const nextAlerts: BellAlert[] = [];
        if (res.summary.pendingOrdersCount > 0) {
          nextAlerts.push({
            title: `${res.summary.pendingOrdersCount} đơn hàng cần xử lý`,
            detail: 'Kiểm tra xác nhận, đóng gói và giao vận.',
            path: '/admin/orders',
          });
        }
        if (res.outOfStockCount > 0 || res.lowStockCount > 0) {
          nextAlerts.push({
            title: `Cảnh báo tồn kho (${res.outOfStockCount} hết / ${res.lowStockCount} sắp hết)`,
            detail: 'Nhập bổ sung tồn kho để tránh gián đoạn bán hàng.',
            path: '/admin/inventory',
          });
        }
        setAlerts(nextAlerts);
      })
      .catch(() => {
        // Bỏ qua lỗi nạp thông báo phụ
      });
    return () => {
      cancelled = true;
    };
  }, [user, canView, currentRoute.id]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAFAFA] p-4 sm:p-6">
        <div className="w-full max-w-sm">
          <LoadingState label="Đang kiểm tra phiên quản trị GPA..." />
        </div>
      </div>
    );
  }

  if (!user) {
    return <AdminLoginPage onBackStorefront={navigateToStorefront} />;
  }

  const hasRoutePermission = (() => {
    if (currentRoute.id === 'dashboard') {
      return canView('dashboard') || canView('finance');
    }
    if (currentRoute.id === 'content') {
      return (
        canView('content') ||
        canView('banners') ||
        canView('articles') ||
        canView('video_reviews')
      );
    }
    if (currentRoute.id === 'settings') {
      return canView('settings') || canView('employees') || canView('activity_logs');
    }
    return canView(currentRoute.id);
  })();

  const renderActivePage = () => {
    if (!hasRoutePermission) {
      const firstPermitted = ADMIN_ROUTES.find((r) => canView(r.id));
      return (
        <div className="flex flex-col items-center justify-center rounded-xl border border-[#FECACA] bg-white px-4 py-10 sm:px-6 sm:py-16 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#FEF2F2] text-[#DC2626]">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-base font-bold text-[#0A0A0A]">
            Không có quyền truy cập phân hệ này (403)
          </h2>
          <p className="mt-1 max-w-md text-xs text-[#52525B]">
            Vai trò tài khoản hiện tại của bạn không được cấp quyền xem phân hệ &ldquo;{currentRoute.label}&rdquo;.
          </p>
          {firstPermitted && (
            <button
              type="button"
              onClick={() => navigate(firstPermitted.path)}
              className="mt-5 rounded-lg bg-[#0A0A0A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#27272A] cursor-pointer"
            >
              Về phân hệ {firstPermitted.label}
            </button>
          )}
        </div>
      );
    }

    switch (currentRoute.id) {
      case 'dashboard':
        return <DashboardOverviewPage onNavigate={navigate} onToast={showToast} initialTab="overview" />;
      case 'finance':
        return <DashboardOverviewPage onNavigate={navigate} onToast={showToast} initialTab="finance" />;
      case 'products':
        return <ProductsPage onToast={showToast} />;
      case 'categories':
        return <CategoriesPage onToast={showToast} />;
      case 'brands':
        return <BrandsPage onToast={showToast} />;
      case 'merchandising':
        return <MerchandisingPage onToast={showToast} />;
      case 'orders':
        return <OrdersPage onToast={showToast} />;
      case 'customers':
        return <CustomersPage onToast={showToast} />;
      case 'inventory':
        return <InventoryPage onToast={showToast} />;
      case 'promotions':
        return <PromotionsPage onToast={showToast} />;
      case 'content':
        return <ContentManagementPage onToast={showToast} initialTab="banners" />;
      case 'banners':
        return <ContentManagementPage onToast={showToast} initialTab="banners" />;
      case 'articles':
        return <ContentManagementPage onToast={showToast} initialTab="articles" />;
      case 'video_reviews':
        return <ContentManagementPage onToast={showToast} initialTab="video_reviews" />;
      case 'seo':
        return <SeoManagementPage onToast={showToast} />;
      case 'reports':
        return <ReportsCenterPage onToast={showToast} />;
      case 'analytics':
        return <AnalyticsTrafficPage onToast={showToast} />;
      case 'settings':
        return <SettingsPage onToast={showToast} initialTab="store" />;
      case 'employees':
        return <SettingsPage onToast={showToast} initialTab="employees" />;
      case 'activity_logs':
        return <SettingsPage onToast={showToast} initialTab="activity_logs" />;
      default:
        return <DashboardOverviewPage onNavigate={navigate} onToast={showToast} initialTab="overview" />;
    }
  };

  return (
    <>
      <AdminLayout
        currentRoute={currentRoute}
        onNavigate={navigate}
        onOpenStorefront={navigateToStorefront}
        alerts={alerts}
      >
        {renderActivePage()}
      </AdminLayout>
      <ToastBanner toast={toast} onDismiss={() => setToast(null)} />
    </>
  );
};

export const AdminApp: React.FC = () => (
  <AdminAuthProvider>
    <AdminShell />
  </AdminAuthProvider>
);

export default AdminApp;
