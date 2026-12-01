import { prismArt } from "./_components/assets";
import Bento from "./_components/Bento";
import Cta from "./_components/Cta";
import Hero from "./_components/Hero";
import PricingTiles from "./_components/PricingTiles";
import Spotlight from "./_components/Spotlight";

export default function PrismHome() {
  const art = prismArt();
  return (
    <>
      <Hero poster={art.src["P-02"]} />
      <Bento art={art.src} />
      <Spotlight shot={art.src["P-06"]} corners={art.corners["P-06"]} />
      <PricingTiles compact />
      <Cta />
    </>
  );
}
