import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Partners from "@/components/Partners";
import CoursesSection from "@/components/CoursesSection";
import CategoriesSection from "@/components/CategoriesSection";
import FeatureSection from "@/components/FeatureSection";
import CtaSection from "@/components/CtaSection";
import Testimonials from "@/components/Testimonials";
import Footer from "@/components/Footer";
import { getCategoriesWithCounts, getFeaturedCourses, getPlatformStats } from "@/lib/services/courses";
import { getTopTestimonials } from "@/lib/services/reviews";

export default async function HomePage() {
  const [featured, categories, stats, testimonials] = await Promise.all([
    getFeaturedCourses(6),
    getCategoriesWithCounts(),
    getPlatformStats(),
    getTopTestimonials(3),
  ]);

  return (
    <main className="relative bg-white">
      <Header />
      <Hero stats={stats} />
      <Partners />
      <CoursesSection courses={featured} categories={categories} />
      <CategoriesSection categories={categories} />
      <FeatureSection stats={stats} showcaseCourse={featured[0] ?? null} />
      <CtaSection stats={stats} />
      <Testimonials testimonials={testimonials} />
      <Footer />
    </main>
  );
}
