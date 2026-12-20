import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import { serif } from "../_components/fonts";
import Rail from "../_tools/Rail";
import Sheet from "../_tools/Sheet";
import Close from "./_components/Close";
import { ORDER, SCENES, sceneNo, type SceneKey } from "./_components/copy";
import Hero from "./_components/Hero";
import { Goals, TeamPrice, Views } from "./_components/Scenes";
import t from "../_tools/tools.module.css";

export const metadata: Metadata = pageMetadata({
  title: "Grow Work: free project management for small teams",
  description:
    "Grow Work keeps your team's tasks, projects and goals in one place. See work as a list, board, calendar or timeline. Free for up to 15 people. Get early access.",
  path: "/growwork",
  image: { url: "/og/growwork.jpg", width: 1200, height: 630, alt: "Grow Work: everyone knows what’s next. Four plush teammates in front of a project board." },
});

const RAIL = ORDER.map((k) => ({ id: SCENES[k].id, name: SCENES[k].name, dark: SCENES[k].dark }));
/** A scene's tab, as its sheet peeks up under the scene before. */
const tab = (k: SceneKey) => ({ id: SCENES[k].id, n: sceneNo(k), name: SCENES[k].name, dark: SCENES[k].dark });

/* Grow Work, the team workspace, told the way the other tools are: a title
   card, then one project seen four ways, the cut to the goal it serves, and
   the price. The app itself is a site of its own; this is its front door. */
export default function GrowWorkReel() {
  return (
    <div className={`${serif.variable} ${t.page}`}>
      <Hero />
      <div className={`${t.film} ${t.sheets}`}>
        <Rail scenes={RAIL} label="The scenes of the project" />
        <Sheet id={SCENES.views.id} first>
          <Views />
        </Sheet>
        <Sheet {...tab("goals")}>
          <Goals />
        </Sheet>
        <Sheet {...tab("price")}>
          <TeamPrice />
        </Sheet>
      </div>
      <Close />
    </div>
  );
}
