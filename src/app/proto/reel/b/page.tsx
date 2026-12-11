import type { Metadata } from "next";
import AgentFrame from "./_components/AgentFrame";
import Board from "./_components/Board";
import { AGENT, NEXT, ROUTES, SEARCH } from "./_components/copy";
import { BlankFrame, EndFrame, Go, Sheet, TitleFrame } from "./_components/Frames";
import Scene from "./_components/Scene";
import SearchFrame from "./_components/SearchFrame";
import b from "./b.module.css";

export const metadata: Metadata = {
  title: "Growmerce: we make AI that sells for your store",
  description: "Growmerce is an AI studio for online stores. Growmerce Agent is launching soon; Growsearch is live on Shopify.",
};

/* Restored from git (ea8dea5, 2 Dec 2026) for comparison; this concept is one board, so it stays whole.
   Home B, "The storyboard". The studio's storyboard on a sunlit light table:
   five pinned frames, and the camera moves from one to the next as you
   scroll. The frame under the camera turns from pencil sketch to colour and
   plays. Frame 1 is the company, 2 and 3 are the tools, 4 is still blank,
   5 is the end card. */
export default function ReelHomeB() {
  return (
    <Board>
      <Scene index={0} caption={<Sheet />}>
        <TitleFrame />
      </Scene>
      <Scene
        index={1}
        caption={
          <>
            <h2 className={b.h2}>{AGENT.title}</h2>
            <div className={b.capSide}>
              <p className={b.line}>{AGENT.line}</p>
              <Go href={ROUTES.agent}>{AGENT.link}</Go>
            </div>
          </>
        }
      >
        <AgentFrame />
      </Scene>
      <Scene
        index={2}
        caption={
          <>
            <h2 className={b.h2}>{SEARCH.title}</h2>
            <div className={b.capSide}>
              <p className={b.line}>{SEARCH.line}</p>
              <Go href={ROUTES.growsearch}>{SEARCH.link}</Go>
            </div>
          </>
        }
      >
        <SearchFrame />
      </Scene>
      <Scene
        index={3}
        caption={
          <>
            <h2 className={b.h2}>{NEXT.title}</h2>
            <div className={b.capSide}>
              <p className={b.line}>{NEXT.line}</p>
            </div>
          </>
        }
      >
        <BlankFrame />
      </Scene>
      <Scene index={4} last>
        <EndFrame />
      </Scene>
    </Board>
  );
}
