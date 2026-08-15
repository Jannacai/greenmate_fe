import { getSuaProducts } from '@/lib/api/product';
import { MARKETING_PRODUCT_SLIDER_SECTION_GRAY_CLASS } from '@/lib/shared/breakpoints';
import ProductSliderClient from '@/components/product/ProductSliderClient';
import ProductSliderStatic from '@/components/product/ProductSliderStatic';

/** Server Component — fetch catalog qua lib/api (cache + API/mock fallback). */
export default async function HomeSuaProductSlider() {
  const suaProducts = await getSuaProducts({ limit: 12 });

  if (!suaProducts.length) return null;

  return (
    <div className={MARKETING_PRODUCT_SLIDER_SECTION_GRAY_CLASS}>
      <ProductSliderClient
        title="Sữa Hạt Organic"
        link="/sua-hat-organic"
        products={suaProducts}
      >
        <ProductSliderStatic
          title="Sữa Hạt Organic"
          link="/sua-hat-organic"
          products={suaProducts}
        />
      </ProductSliderClient>
    </div>
  );
}
