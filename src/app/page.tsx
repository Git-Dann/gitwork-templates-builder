import { Hero } from "@/components/hero/hero";
import { FinalCta } from "@/components/marketing/final-cta";
import { HowItWorks } from "@/components/marketing/how-it-works";
import { Proof } from "@/components/marketing/proof";
import { ValueProps } from "@/components/marketing/value-props";
import { KitStrip } from "@/components/marketing/kit-strip";

export default function HomePage() {
  return (
    <>
      <Hero />
      <KitStrip />
      <ValueProps />
      <HowItWorks />
      <Proof />
      <FinalCta />
    </>
  );
}
