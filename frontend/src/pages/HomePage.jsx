import React from 'react';
import HeroBanner from '../components/home/HeroBanner';
import CategoryHighlights from '../components/home/CategoryHighlights';
import PromoDualBanner from '../components/home/PromoDualBanner';
import HotDealSection from '../components/home/HotDealSection';
import XiaomiFeatureBanner from '../components/home/XiaomiFeatureBanner';
import ServiceBadges from '../components/home/ServiceBadges';
import FeaturedProducts from '../components/home/FeaturedProducts';
import Testimonials from '../components/home/Testimonials';
import TechBlogSection from '../components/home/TechBlogSection';
import BrandLogos from '../components/home/BrandLogos';

export default function HomePage() {
  return (
    <div className="w-full min-h-screen bg-slate-50 flex flex-col">
      {/* 1. Hero Banner Slider with tech waves */}
      <HeroBanner />

      {/* 2. 3 Highlight Category Cards */}
      <CategoryHighlights />

      {/* 3. Dual Promotional Banners */}
      <PromoDualBanner />

      {/* 4. Hot Deal Countdown & Best Sellers Grid */}
      <HotDealSection />

      {/* 5. Wide Xiaomi Feature Banner (#Power meets Style) */}
      <XiaomiFeatureBanner />

      {/* 6. 4 Service USPs */}
      <ServiceBadges />

      {/* 7. Featured Products Grid (9 items + tabs) */}
      <FeaturedProducts />

      {/* 8. Dark Testimonials Section (Center Glowing Card) */}
      <Testimonials />

      {/* 9. Tech Blog Section (2 large cards) */}
      <TechBlogSection />

      {/* 10. Official Brand Partners */}
      <BrandLogos />
    </div>
  );
}
