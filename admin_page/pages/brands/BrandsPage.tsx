/**
 * @file frontend/admin_page/pages/brands/BrandsPage.tsx
 * @description Quản lý Thương hiệu, Nhà sản xuất, Banner thương hiệu, Sản phẩm đề xuất, Bộ sưu tập và SEO.
 */

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Edit3, Plus, Search, Star, Trash2, X } from 'lucide-react';
import { ConfirmDialog, ErrorBanner, LoadingState } from '../../components/common/AdminUi';
import { AdminThumbnail, ImageInputField } from '../../components/common/AdminImageField';
import { PaginationBar } from '../../components/tables/DataTable';
import { useAdminAuth } from '../../hooks/useAdminAuth';
import { usePagination } from '../../hooks/usePagination';
import { adminFetch } from '../../services/apiClient';
import { AdminBrand, AdminProduct } from '../../types/admin';
import { normalizeTextVN, toSlug } from '../../utils/formatters';

export const BrandsPage: React.FC<{
  onToast: (type: 'success' | 'error', message: string) => void;
}> = ({ onToast }) => {
  const { can } = useAdminAuth();
  const [brands, setBrands] = useState<AdminBrand[]>([]);
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState<Partial<AdminBrand> | null>(null);
  const [recQuery, setRecQuery] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<AdminBrand | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [brandRes, prodRes] = await Promise.all([
        adminFetch<{ items: AdminBrand[] }>('/brands'),
        adminFetch<{ items: AdminProduct[] }>('/products').catch(() => ({ items: [] as AdminProduct[] })),
      ]);
      setBrands(brandRes.items);
      setProducts(prodRes.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể tải danh sách thương hiệu.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const brandsPagination = usePagination(brands);

  const productCountByBrandSlug = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of products) {
      const slugs = new Set<string>(
        [p.brand, ...(Array.isArray(p.brands) ? p.brands : [])]
          .filter(Boolean)
          .map((b) => toSlug(b))
      );
      for (const s of slugs) {
        map.set(s, (map.get(s) ?? 0) + 1);
      }
    }
    return map;
  }, [products]);

  const candidateRecommendedProducts = useMemo(() => {
    if (!editing) return [];
    const targetSlug = toSlug(editing.slug?.trim() || editing.name || '');
    const q = normalizeTextVN(recQuery);
    return products
      .filter((p) => {
        if (!targetSlug) return true;
        const pBrands = [p.brand, ...(p.brands ?? [])].filter(Boolean).map((b) => toSlug(b));
        return pBrands.includes(targetSlug);
      })
      .filter((p) => {
        if (!q) return true;
        return normalizeTextVN(`${p.name} ${p.sku}`).includes(q);
      })
      .slice(0, 20);
  }, [editing, products, recQuery]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing?.name?.trim()) return;
    try {
      const slug = editing.slug?.trim() || toSlug(editing.name);
      const payload = {
        ...editing,
        slug,
        seo: {
          seoTitle: editing.seo?.seoTitle?.trim() || `${editing.name.trim()} Chính Hãng | GPA Tools`,
          metaDescription:
            editing.seo?.metaDescription?.trim() || editing.description?.trim() || editing.name.trim(),
          slug,
          canonicalUrl: editing.seo?.canonicalUrl?.trim() || `/mua-sam-theo-thuong-hieu/${slug}`,
          metaRobots: editing.seo?.metaRobots ?? 'index,follow',
          focusKeywords:
            editing.seo?.focusKeywords && editing.seo.focusKeywords.length > 0
              ? editing.seo.focusKeywords
              : [editing.name.trim()],
          ogTitle: editing.seo?.ogTitle?.trim() || editing.name.trim(),
          ogDescription: editing.seo?.ogDescription?.trim() || editing.description?.trim() || '',
          ogImage: editing.seo?.ogImage?.trim() || editing.bannerUrl || editing.logoUrl || '',
          imageAlt: editing.seo?.imageAlt?.trim() || editing.name.trim(),
          schemaType: editing.seo?.schemaType ?? 'CollectionPage',
        },
      };
      if (editing.id) {
        const res = await adminFetch<{ item: AdminBrand }>(`/brands/${editing.id}`, {
          method: 'PUT',
          body: payload,
        });
        setBrands((prev) => prev.map((b) => (b.id === res.item.id ? res.item : b)));
        onToast('success', `Đã cập nhật thương hiệu ${res.item.name}.`);
      } else {
        const res = await adminFetch<{ item: AdminBrand }>('/brands', {
          method: 'POST',
          body: payload,
        });
        setBrands((prev) => [...prev, res.item]);
        onToast('success', `Đã thêm thương hiệu ${res.item.name}.`);
      }
      setEditing(null);
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Không thể lưu thương hiệu.');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await adminFetch(`/brands/${deleteTarget.id}`, { method: 'DELETE' });
      setBrands((prev) => prev.filter((b) => b.id !== deleteTarget.id));
      onToast('success', `Đã xóa thương hiệu ${deleteTarget.name}.`);
      setDeleteTarget(null);
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Không thể xóa thương hiệu.');
    }
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-[#0A0A0A]">Thương hiệu & Nhà sản xuất</h1>
          <p className="mt-0.5 text-xs text-[#71717A]">
            Quản lý hãng phân phối chính hãng, banner trang /brands/:brand, sản phẩm đề xuất và thông tin SEO.
          </p>
        </div>
        {can('brands', 'create') && (
          <button
            type="button"
            onClick={() => {
              setRecQuery('');
              setEditing({
                name: '',
                slug: '',
                manufacturer: '',
                origin: '',
                collections: ['Dòng công trình'],
                productGroups: [],
                description: '',
                logoUrl: '',
                bannerUrl: '',
                recommendedProductIds: [],
                isFeatured: false,
                sortOrder: brands.length + 1,
              });
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#DC2626] px-4 py-2 text-xs font-medium text-white hover:bg-[#B91C1C] cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Thêm thương hiệu</span>
          </button>
        )}
      </div>

      {error && <ErrorBanner message={error} onRetry={loadData} />}
      {loading ? (
        <LoadingState />
      ) : (
        <div className="overflow-hidden rounded-xl border border-[#E4E4E7] bg-white">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-[#E4E4E7] text-left text-xs">
              <thead className="bg-[#FAFAFA] text-[11px] font-semibold uppercase text-[#52525B]">
                <tr>
                  <th className="px-2.5 py-2.5 sm:px-4 sm:py-3">Logo</th>
                  <th className="px-2.5 py-2.5 sm:px-4 sm:py-3">Thương hiệu & Nhà sản xuất</th>
                  <th className="px-2.5 py-2.5 sm:px-4 sm:py-3">Xuất xứ</th>
                  <th className="px-2.5 py-2.5 sm:px-4 sm:py-3 text-center">Sản phẩm liên kết</th>
                  <th className="px-2.5 py-2.5 sm:px-4 sm:py-3">Bộ sưu tập</th>
                  <th className="px-2.5 py-2.5 sm:px-4 sm:py-3 text-center">Trạng thái</th>
                  <th className="px-2.5 py-2.5 sm:px-4 sm:py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F4F4F5]">
                {brandsPagination.pagedItems.map((brand) => {
                  const linkedCount = productCountByBrandSlug.get(brand.slug) ?? 0;
                  return (
                    <tr key={brand.id} className="hover:bg-[#FAFAFA]">
                      <td className="px-2.5 py-2.5 sm:px-4 sm:py-3">
                        <AdminThumbnail
                          src={brand.logoUrl}
                          alt={brand.name}
                          size="md"
                          fit="contain"
                        />
                      </td>
                      <td className="px-2.5 py-2.5 sm:px-4 sm:py-3">
                        <div className="flex items-center gap-2">
                          <span className="text-xs sm:text-sm font-bold text-[#0A0A0A]">{brand.name}</span>
                          <span className="text-[11px] font-medium text-[#71717A] tabular-nums">
                            #{brand.sortOrder}
                          </span>
                        </div>
                        <div className="text-[#52525B]">{brand.manufacturer}</div>
                        <div className="max-w-[180px] sm:max-w-md truncate text-[11px] text-[#71717A]">
                          /brands/{brand.slug} · {brand.description}
                        </div>
                      </td>
                      <td className="px-2.5 py-2.5 sm:px-4 sm:py-3 text-[#52525B]">{brand.origin}</td>
                      <td className="px-2.5 py-2.5 sm:px-4 sm:py-3 text-center">
                        <span className="whitespace-nowrap rounded border border-[#E4E4E7] bg-[#FAFAFA] px-2 py-0.5 font-semibold text-[#0A0A0A] tabular-nums">
                          {linkedCount} SP
                        </span>
                      </td>
                      <td className="px-2.5 py-2.5 sm:px-4 sm:py-3">
                        <div className="flex flex-wrap gap-1">
                          {brand.collections.map((c) => (
                            <span
                              key={c}
                              className="rounded-md border border-[#E4E4E7] bg-[#FAFAFA] px-2 py-0.5 text-[11px] text-[#52525B]"
                            >
                              {c}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-2.5 py-2.5 sm:px-4 sm:py-3 text-center">
                        {brand.isFeatured ? (
                          <span className="inline-flex whitespace-nowrap items-center gap-1 rounded bg-[#FEF2F2] px-2 py-0.5 text-[11px] font-semibold text-[#DC2626]">
                            <Star className="h-3 w-3 fill-[#DC2626]" />
                            Nổi bật
                          </span>
                        ) : (
                          <span className="text-[#71717A]">Tiêu chuẩn</span>
                        )}
                      </td>
                      <td className="px-2.5 py-2.5 sm:px-4 sm:py-3 text-right">
                        <div className="inline-flex gap-1.5">
                          {can('brands', 'edit') && (
                            <button
                              type="button"
                              onClick={() => {
                                setRecQuery('');
                                setEditing(brand);
                              }}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E4E4E7] hover:border-[#DC2626] hover:text-[#DC2626] cursor-pointer"
                              title="Chỉnh sửa thương hiệu"
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                            </button>
                          )}
                          {can('brands', 'delete') && (
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(brand)}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E4E4E7] text-[#DC2626] hover:bg-[#FEF2F2] cursor-pointer"
                              title="Xóa thương hiệu"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <PaginationBar
            page={brandsPagination.page}
            pageSize={brandsPagination.pageSize}
            totalItems={brandsPagination.totalItems}
            onPageChange={brandsPagination.setPage}
            unitLabel="thương hiệu"
          />
        </div>
      )}

      {editing && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-2.5 sm:p-4"
          onClick={() => setEditing(null)}
        >
          <form
            onSubmit={handleSave}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[90dvh] overflow-y-auto rounded-2xl border border-[#E4E4E7] bg-white p-4 sm:p-6 shadow-2xl space-y-3.5 sm:space-y-4 text-xs"
          >
            <div className="flex items-center justify-between border-b border-[#F4F4F5] pb-3">
              <h2 className="text-sm sm:text-base font-bold text-[#0A0A0A]">
                {editing.id ? 'Chỉnh sửa thương hiệu' : 'Thêm thương hiệu mới'}
              </h2>
              <button type="button" onClick={() => setEditing(null)} className="cursor-pointer">
                <X className="h-5 w-5 text-[#71717A]" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1 block font-medium">Tên thương hiệu *</span>
                <input
                  required
                  value={editing.name ?? ''}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                  className="h-9 w-full rounded-lg border border-[#D4D4D8] px-3"
                />
              </label>
              <label className="block">
                <span className="mb-1 block font-medium">Đường dẫn (/brands/:slug)</span>
                <input
                  value={editing.slug ?? ''}
                  placeholder="Tự động tạo từ tên nếu để trống"
                  onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                  className="h-9 w-full rounded-lg border border-[#D4D4D8] px-3 font-mono"
                />
              </label>
              <label className="block">
                <span className="mb-1 block font-medium">Nhà sản xuất</span>
                <input
                  value={editing.manufacturer ?? ''}
                  onChange={(e) => setEditing({ ...editing, manufacturer: e.target.value })}
                  className="h-9 w-full rounded-lg border border-[#D4D4D8] px-3"
                />
              </label>
              <label className="block">
                <span className="mb-1 block font-medium">Xuất xứ</span>
                <input
                  value={editing.origin ?? ''}
                  onChange={(e) => setEditing({ ...editing, origin: e.target.value })}
                  className="h-9 w-full rounded-lg border border-[#D4D4D8] px-3"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <ImageInputField
                label="Logo thương hiệu"
                fit="contain"
                value={editing.logoUrl ?? ''}
                onChange={(url) => setEditing({ ...editing, logoUrl: url })}
                onErrorToast={(msg) => onToast('error', msg)}
              />
              <ImageInputField
                label="Banner trang thương hiệu"
                fit="cover"
                value={editing.bannerUrl ?? ''}
                onChange={(url) => setEditing({ ...editing, bannerUrl: url })}
                onErrorToast={(msg) => onToast('error', msg)}
              />
            </div>

            <label className="block">
              <span className="mb-1 block font-medium">Bộ sưu tập (phân cách bởi dấu phẩy)</span>
              <input
                value={(editing.collections ?? []).join(', ')}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    collections: e.target.value
                      .split(',')
                      .map((s) => s.trim())
                      .filter(Boolean),
                  })
                }
                className="h-9 w-full rounded-lg border border-[#D4D4D8] px-3"
              />
            </label>

            <label className="block">
              <span className="mb-1 block font-medium">Nội dung giới thiệu thương hiệu</span>
              <textarea
                rows={2}
                value={editing.description ?? ''}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                className="w-full rounded-lg border border-[#D4D4D8] p-2.5"
              />
            </label>

            {/* Sản phẩm đề xuất trên trang thương hiệu */}
            <div className="rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] p-3 sm:p-3.5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-1">
                <span className="font-semibold text-[#0A0A0A]">
                  Sản phẩm đề xuất nổi bật ({(editing.recommendedProductIds ?? []).length})
                </span>
                <span className="text-[11px] text-[#71717A]">
                  Hiển thị đầu trang /brands/{editing.slug || toSlug(editing.name || 'brand')}
                </span>
              </div>
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#71717A]" />
                <input
                  type="search"
                  value={recQuery}
                  onChange={(e) => setRecQuery(e.target.value)}
                  placeholder="Tìm SKU hoặc tên sản phẩm thuộc thương hiệu..."
                  className="h-8 w-full rounded-lg border border-[#D4D4D8] bg-white pr-3 pl-8"
                />
              </div>
              <div className="max-h-36 overflow-y-auto rounded-lg border border-[#E4E4E7] bg-white divide-y divide-[#F4F4F5]">
                {candidateRecommendedProducts.length === 0 ? (
                  <div className="py-3 text-center text-[11px] text-[#71717A]">
                    Chưa có sản phẩm liên kết với thương hiệu này.
                  </div>
                ) : (
                  candidateRecommendedProducts.map((p) => {
                    const checked = (editing.recommendedProductIds ?? []).includes(p.id);
                    return (
                      <label
                        key={p.id}
                        className="flex items-center gap-2 px-3 py-1.5 hover:bg-[#FAFAFA] cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => {
                            const curr = editing.recommendedProductIds ?? [];
                            setEditing({
                              ...editing,
                              recommendedProductIds: checked
                                ? curr.filter((id) => id !== p.id)
                                : [...curr, p.id],
                            });
                          }}
                          className="h-3.5 w-3.5 accent-[#DC2626]"
                        />
                        <span className="font-mono text-[11px] font-semibold text-[#52525B]">
                          {p.sku}
                        </span>
                        <span className="truncate text-[#0A0A0A]">{p.name}</span>
                      </label>
                    );
                  })
                )}
              </div>
            </div>

            {/* SEO cho trang thương hiệu */}
            <div className="rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] p-3.5 space-y-2.5">
              <div className="font-semibold text-[#0A0A0A]">Cấu hình SEO trang thương hiệu</div>
              <label className="block">
                <span className="mb-1 block font-medium text-[#52525B]">SEO Title</span>
                <input
                  value={editing.seo?.seoTitle ?? ''}
                  placeholder={`${editing.name || 'Thương hiệu'} Chính Hãng | GPA Tools`}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      seo: { ...(editing.seo ?? ({} as AdminBrand['seo'])), seoTitle: e.target.value },
                    })
                  }
                  className="h-8 w-full rounded-lg border border-[#D4D4D8] bg-white px-2.5"
                />
              </label>
              <label className="block">
                <span className="mb-1 block font-medium text-[#52525B]">Meta Description</span>
                <textarea
                  rows={2}
                  value={editing.seo?.metaDescription ?? ''}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      seo: {
                        ...(editing.seo ?? ({} as AdminBrand['seo'])),
                        metaDescription: e.target.value,
                      },
                    })
                  }
                  className="w-full rounded-lg border border-[#D4D4D8] bg-white p-2"
                />
              </label>
              <label className="block">
                <span className="mb-1 block font-medium text-[#52525B]">
                  Focus Keywords (phân cách bởi dấu phẩy)
                </span>
                <input
                  value={(editing.seo?.focusKeywords ?? []).join(', ')}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      seo: {
                        ...(editing.seo ?? ({} as AdminBrand['seo'])),
                        focusKeywords: e.target.value
                          .split(',')
                          .map((s) => s.trim())
                          .filter(Boolean),
                      },
                    })
                  }
                  className="h-8 w-full rounded-lg border border-[#D4D4D8] bg-white px-2.5"
                />
              </label>
            </div>

            <label className="flex items-center gap-2 font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={editing.isFeatured ?? false}
                onChange={(e) => setEditing({ ...editing, isFeatured: e.target.checked })}
                className="h-4 w-4 accent-[#DC2626]"
              />
              <span>Hiển thị ở dải thương hiệu nổi bật trang chủ</span>
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-lg border border-[#D4D4D8] px-4 py-2 font-medium cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="rounded-lg bg-[#DC2626] px-4 py-2 font-medium text-white hover:bg-[#B91C1C] cursor-pointer"
              >
                Lưu thương hiệu
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Xác nhận xóa thương hiệu"
        description={`Bạn chắc chắn muốn xóa thương hiệu "${deleteTarget?.name}"?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
