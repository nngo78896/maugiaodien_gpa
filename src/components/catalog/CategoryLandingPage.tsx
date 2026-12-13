import React from 'react';
import { getCategoryEditorialCopy } from '../../data/categoryGuides';
import { FeaturedCategoryItem } from '../../types/store';
import { CategoryDirectoryItem } from '../../utils/categoryHierarchy';
import { getCategoryChildUrl } from '../../utils/seoUrls';
import { ProductImage } from '../common/ProductImage';

interface CategoryLandingPageProps {
  category: FeaturedCategoryItem;
  overview?: string;
  brands?: string[];
  subCategories: CategoryDirectoryItem[];
  onSelectSubCategory: (subCategory: string) => void;
}

export const CategoryLandingPage: React.FC<CategoryLandingPageProps> = ({
  category,
  overview,
  brands = [],
  subCategories,
  onSelectSubCategory,
}) => {
  const editorial = getCategoryEditorialCopy(category, brands, overview);

  return (
    <section className="mx-auto min-h-[60vh] w-full max-w-[1360px] flex-1 px-4 py-6 pb-24 sm:px-6 sm:py-8 sm:pb-24 md:pb-12 lg:px-8">
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-[#172033] sm:text-3xl">
          {editorial.headingTitle}
        </h1>
        <div className="mt-3 max-w-4xl space-y-2 text-sm leading-6 text-[#334155]">
          {editorial.introParagraphs.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
          <p>
            Tất cả sản phẩm đến từ các thương hiệu uy tín như{' '}
            <span className="font-semibold text-[#172033]">{editorial.brandsHighlight}</span>{' '}
            với đầy đủ bảo hành chính hãng và giao hàng toàn quốc.
          </p>
        </div>
      </header>

      {/* Bảng 6 cột chứa đầy đủ các mục con của danh mục (bấm vào từng ô để lọc thẳng danh sách sản phẩm) */}
      <section aria-label={`Danh mục con ${editorial.headingTitle}`}>
        <div className="grid grid-cols-2 border-t border-l border-[#E2E8F0] bg-white sm:grid-cols-3 lg:grid-cols-6">
          {subCategories.map(
            ({ subCategory, productCount, representativeProduct, thumbnailUrl, visualKind }) => (
              <a
                key={subCategory}
                href={getCategoryChildUrl(category, subCategory)}
                onClick={(event) => {
                  event.preventDefault();
                  onSelectSubCategory(subCategory);
                }}
                className="group flex min-w-0 flex-col items-center justify-between border-r border-b border-[#E2E8F0] bg-white p-4 text-center transition-colors hover:bg-[#FEF2F2]/40 hover:text-[#DC2626]"
              >
                <div className="aspect-square w-full max-w-[124px] overflow-hidden bg-white p-1">
                  <ProductImage
                    src={thumbnailUrl ?? (productCount > 0 ? representativeProduct?.imageUrl : undefined)}
                    alt={subCategory}
                    visualKind={visualKind ?? representativeProduct?.visualKind ?? category.visualKind}
                    accentColor={representativeProduct?.colorHex ?? category.accentColor}
                    surface="white"
                    loading="lazy"
                    className="h-full w-full transition-transform duration-200 group-hover:scale-105"
                  />
                </div>
                <div className="mt-3 w-full">
                  <span className="block text-[13px] font-semibold leading-snug text-[#172033] group-hover:text-[#DC2626]">
                    {subCategory}{' '}
                    <span className="font-normal text-[#64748B]">({productCount})</span>
                  </span>
                </div>
                <span className="sr-only">
                  Xem {productCount} sản phẩm trong danh mục {subCategory}
                </span>
              </a>
            )
          )}
        </div>
      </section>

      {/* Bài viết ngắn về danh mục ở bên dưới */}
      <section
        aria-label={`Kiến thức chọn mua ${editorial.headingTitle}`}
        className="mt-8 border-t border-[#E2E8F0] pt-6"
      >
        <h2 className="text-lg font-bold text-[#172033]">
          {editorial.articleTitle}
        </h2>
        <div className="mt-3 max-w-4xl space-y-2.5 text-sm leading-6 text-[#475569]">
          <p>{editorial.articleLead}</p>
          {editorial.articlePoints.map((point, index) => (
            <p key={index}>
              {point.lead && (
                <strong className="font-semibold text-[#172033]">{point.lead} </strong>
              )}
              {point.body}
            </p>
          ))}
        </div>
      </section>
    </section>
  );
};
