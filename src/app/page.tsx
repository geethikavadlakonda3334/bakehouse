import { HeroSection } from '@/components/hero/HeroSection';
import { HomeHighlights } from '@/components/home/HomeHighlights';
import { ReviewsCarousel } from '@/components/reviews/ReviewsCarousel';

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <HomeHighlights />
      <ReviewsCarousel />
    </>
  );
}
