import { Hero } from '../components/Hero'
import { CategoriesSection } from '../components/CategoriesSection'
import { AiTasteBoxSection } from '../components/ai/AiTasteBoxSection'
import { FeaturedSection } from '../components/FeaturedSection'
import { WhyUs } from '../components/WhyUs'

export function HomePage() {
  return (
    <>
      <Hero />
      <CategoriesSection />
      <AiTasteBoxSection />
      <FeaturedSection />
      <WhyUs />
    </>
  )
}
