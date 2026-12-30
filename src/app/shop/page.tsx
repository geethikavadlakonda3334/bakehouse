import type { Metadata } from 'next';
import { ProductGrid } from '@/components/products/ProductGrid';

export const metadata: Metadata = {
  title: 'Shop — The Bakehouse',
  description:
    'Browse handcrafted cheesecakes, Belgian chocolate truffle cakes, Parisian macarons, croissants, and cupcakes.',
};

export default function ShopPage() {
  return (
    <div className="bg-[#FBF8F4]">
      <ProductGrid />
    </div>
  );
}
