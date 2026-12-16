import HowItWorks from "@/components/how-it-works";
import SiteFooter from "@/components/site-footer";
import TakerMarquee from "@/components/taker-marquee";
import { takers } from "@/lib/takers";

/** 首页首屏以下：接单者跑马灯 → 怎么玩 → 页脚，全部沿用首屏的深空风格 */
const HomePage = () => (
  <main className="night-page">
    <TakerMarquee takers={takers} />

    <HowItWorks />

    <SiteFooter />
  </main>
);

export default HomePage;
