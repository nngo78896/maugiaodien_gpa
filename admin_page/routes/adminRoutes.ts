/**
 * @file frontend/admin_page/routes/adminRoutes.ts
 * @description Định nghĩa toàn bộ tuyến đường nội bộ của Admin (/admin/*), nhóm điều hướng và quyền yêu cầu.
 */

import { AdminModuleId } from '../types/admin';

export interface AdminRouteConfig {
  id: AdminModuleId;
  path: string;
  label: string;
  group: 'overview' | 'catalog' | 'content_seo' | 'system';
  description: string;
  showInSidebar: boolean;
  sidebarAliasId?: AdminModuleId;
}

export const ADMIN_ROUTE_GROUPS: { id: AdminRouteConfig['group']; label: string }[] = [
  { id: 'overview', label: 'Tổng quan' },
  { id: 'catalog', label: 'Sản phẩm & Bán hàng' },
  { id: 'content_seo', label: 'Nội dung & SEO' },
  { id: 'system', label: 'Hệ thống' },
];

export const ADMIN_ROUTES: AdminRouteConfig[] = [
  {
    id: 'dashboard',
    path: '/admin',
    label: 'Dashboard',
    group: 'overview',
    description: 'Tổng quan doanh thu, đơn hàng, tồn kho và tài chính kế toán',
    showInSidebar: true,
  },
  {
    id: 'products',
    path: '/admin/products',
    label: 'Sản phẩm',
    group: 'catalog',
    description: 'Quản lý sản phẩm tập trung, biến thể, giá bán và thông số',
    showInSidebar: true,
  },
  {
    id: 'categories',
    path: '/admin/categories',
    label: 'Danh mục',
    group: 'catalog',
    description: 'Cây danh mục nhiều cấp và phân nhóm sản phẩm',
    showInSidebar: true,
  },
  {
    id: 'brands',
    path: '/admin/brands',
    label: 'Thương hiệu',
    group: 'catalog',
    description: 'Thương hiệu ủy quyền, logo, xuất xứ và trang hãng',
    showInSidebar: true,
  },
  {
    id: 'promotions',
    path: '/admin/promotions',
    label: 'Khuyến mãi',
    group: 'catalog',
    description: 'Mã giảm giá, chương trình ưu đãi và đánh giá sản phẩm',
    showInSidebar: true,
  },
  {
    id: 'orders',
    path: '/admin/orders',
    label: 'Đơn hàng',
    group: 'catalog',
    description: 'Xử lý đơn hàng, trạng thái giao vận và hoàn tiền',
    showInSidebar: true,
  },
  {
    id: 'inventory',
    path: '/admin/inventory',
    label: 'Quản lý kho',
    group: 'catalog',
    description: 'Nhập xuất kho, kiểm kê, nhà cung cấp và cảnh báo tồn',
    showInSidebar: true,
  },
  {
    id: 'merchandising',
    path: '/admin/merchandising',
    label: 'Trưng bày, hiển thị',
    group: 'content_seo',
    description: 'Sắp xếp sản phẩm nổi bật, bán chạy và vị trí hiển thị trên web',
    showInSidebar: true,
  },
  {
    id: 'content',
    path: '/admin/content',
    label: 'Quản lý nội dung',
    group: 'content_seo',
    description: 'Quản lý Banner & Slider, Bài viết & Tin tức, Video Review và trang tĩnh',
    showInSidebar: true,
  },
  {
    id: 'seo',
    path: '/admin/seo',
    label: 'Quản lý SEO',
    group: 'content_seo',
    description: 'Tối ưu tiêu đề, mô tả Google, từ khóa và chuyển hướng liên kết',
    showInSidebar: true,
  },
  {
    id: 'settings',
    path: '/admin/settings',
    label: 'Cài đặt hệ thống',
    group: 'system',
    description: 'Thông tin cửa hàng, VAT, vận chuyển, thanh toán và phân quyền nhân viên',
    showInSidebar: true,
  },

  // Các tuyến đường phụ vẫn hoạt động khi truy cập trực tiếp hoặc từ thông báo / tab nội bộ
  {
    id: 'finance',
    path: '/admin/finance',
    label: 'Tài chính & Kế toán',
    group: 'overview',
    description: 'Doanh thu thuần, giá vốn, chi phí, đối soát và lợi nhuận ước tính',
    showInSidebar: false,
    sidebarAliasId: 'dashboard',
  },
  {
    id: 'banners',
    path: '/admin/banners',
    label: 'Banner & Slider',
    group: 'content_seo',
    description: 'Quản lý banner trang chủ, banner khuyến mãi và lịch hiển thị',
    showInSidebar: false,
    sidebarAliasId: 'content',
  },
  {
    id: 'articles',
    path: '/admin/articles',
    label: 'Bài viết & Tin tức',
    group: 'content_seo',
    description: 'Bài viết kiến thức kỹ thuật, hướng dẫn chọn máy và tin tức',
    showInSidebar: false,
    sidebarAliasId: 'content',
  },
  {
    id: 'video_reviews',
    path: '/admin/video-reviews',
    label: 'Video Review',
    group: 'content_seo',
    description: 'Video review thực tế sản phẩm trên TikTok/YouTube/Facebook',
    showInSidebar: false,
    sidebarAliasId: 'content',
  },
  {
    id: 'customers',
    path: '/admin/customers',
    label: 'Khách hàng',
    group: 'catalog',
    description: 'Hồ sơ khách hàng, phân nhóm doanh nghiệp/thân thiết',
    showInSidebar: false,
    sidebarAliasId: 'orders',
  },
  {
    id: 'reports',
    path: '/admin/reports',
    label: 'Báo cáo tổng hợp',
    group: 'overview',
    description: 'Báo cáo tài chính, bán hàng và xuất CSV/In',
    showInSidebar: false,
    sidebarAliasId: 'dashboard',
  },
  {
    id: 'analytics',
    path: '/admin/analytics',
    label: 'Truy cập & Hiệu quả',
    group: 'overview',
    description: 'Phễu chuyển đổi, nguồn truy cập và cấu hình GA4',
    showInSidebar: false,
    sidebarAliasId: 'dashboard',
  },
  {
    id: 'employees',
    path: '/admin/employees',
    label: 'Nhân viên & Phân quyền',
    group: 'system',
    description: 'Quản lý tài khoản nhân viên và phân quyền RBAC',
    showInSidebar: false,
    sidebarAliasId: 'settings',
  },
  {
    id: 'activity_logs',
    path: '/admin/activity-logs',
    label: 'Nhật ký & Bảo mật',
    group: 'system',
    description: 'Lịch sử thao tác quan trọng và phiên đăng nhập',
    showInSidebar: false,
    sidebarAliasId: 'settings',
  },
];

export function matchAdminRoute(pathname: string): AdminRouteConfig {
  const clean = pathname.replace(/\/+$/, '') || '/admin';
  const found = ADMIN_ROUTES.find((r) => r.path === clean);
  return found ?? ADMIN_ROUTES[0];
}
