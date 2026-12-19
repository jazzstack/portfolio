import { AboutSnippet } from "@/components/home/AboutSnippet";
import { ContactCta } from "@/components/home/ContactCta";
import { FeaturedWork } from "@/components/home/FeaturedWork";
import { Hero } from "@/components/home/Hero";
import { Manifesto } from "@/components/home/Manifesto";
import { Services } from "@/components/home/Services";

export default function HomePage() {
  return (
    <main id="main">
      <Hero />
      <Manifesto />
      <FeaturedWork />
      <AboutSnippet />
      <Services />
      <ContactCta />
    </main>
  );
}
