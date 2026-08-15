import { getHatProducts } from '@/lib/api/product';
import { MARKETING_PRODUCT_SLIDER_SECTION_WHITE_CLASS } from '@/lib/shared/breakpoints';
import ProductSliderClient from '@/components/product/ProductSliderClient';
import ProductSliderStatic from '@/components/product/ProductSliderStatic';

/** Server Component — fetch catalog qua lib/api (cache + API/mock fallback). */
export default async function HomeHatProductSlider() {
  const hatProducts = await getHatProducts({ limit: 12 });

  if (!hatProducts.length) return null;

  return (
    <div className={MARKETING_PRODUCT_SLIDER_SECTION_WHITE_CLASS}>
      <ProductSliderClient
        title="Hạt dinh dưỡng"
        link="/hat-dinh-duong"
        products={hatProducts}
      >
        <ProductSliderStatic
          title="Hạt dinh dưỡng"
          link="/hat-dinh-duong"
          products={hatProducts}
        />
      </ProductSliderClient>
    </div>
  );
}
