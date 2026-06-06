import { Hero } from "@/components/Home/Hero";
import { Categories } from "@/components/Home/Categories";
import { BestSellers } from "@/components/Home/BestSellers";
import { NewArrivals } from "@/components/Home/NewArrivals";
import { PromoBanner } from "@/components/Home/PromoBanner";
import { Testimonials } from "@/components/Home/Testimonials";

export default function HomePage() {
  return (
    <>
      <Hero />
      <Categories />
      <BestSellers />
      <PromoBanner />
      <NewArrivals />
      <Testimonials />
    </>
  );
}
