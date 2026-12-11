import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/page-metadata";
import ContactForm from "../_components/ContactForm";
import { serif } from "../_components/fonts";
import { REEL_TOOLS } from "../_components/reel";
import { PLUSH, Slate } from "../_tools/bits";
import Play from "../_tools/Play";
import t from "../_tools/tools.module.css";
import c from "./about.module.css";

export const metadata: Metadata = pageMetadata({
  title: "About Growmerce",
  description:
    "At Growmerce, we believe powerful ecommerce tools should be within reach of every business, not just those with the biggest budgets.",
  path: "/about",
});

/* Every word on this page is from the owner's About Us content audit
   (Dec 2026), in its order: who we are, our story, the question, the
   mission, the founders, the team, and the contact form it asked for. */

const MOMENTS = [
  { face: "e-confused", line: "A customer searches for something a store already sells but can’t find it." },
  { face: "e-sleepy", line: "A merchant spends hours trying to understand why visitors aren’t buying." },
  { face: "p-cash", line: "Another business pays for multiple tools that make simple tasks unnecessarily complicated." },
] as const;

const MISSION = [
  { face: "p-thumbs-up", name: "Great technology should be for everyone", line: "The best technology shouldn’t belong to the biggest retailers. We’re bringing powerful ecommerce tools within the reach of businesses of every size." },
  { face: "e-on-it", name: "Take the hard out of ecommerce", line: "Running a store is complicated enough. We build simple solutions to the problems merchants deal with every day, without adding more work to their plate." },
  { face: "p-hop", name: "Give every store room to grow", line: "We want store owners to spend less time wrestling with technology and more time doing what matters: serving customers and building their business." },
] as const;

const FOUNDERS = [
  {
    name: "Ishaan Gupta",
    role: "Founder",
    initials: "IG",
    quote: "Building Growsearch has shown me that the real challenge isn’t merely advancing technology; it’s in ensuring it tackles the genuine problems people face. This understanding will drive every product we create moving forward.",
    bio: ["Ishaan is the product-building mind behind Growmerce. He turns real ecommerce challenges into practical technology, from understanding how shoppers search to helping stores make better use of their product data."],
  },
  {
    name: "Akash Gupta",
    role: "Co-founder",
    initials: "AG",
    quote: "Having spent more than 2 decades collaborating with ecommerce businesses, we’ve identified recurring challenges that merchants face. At Growmerce, we’re not just aware of these issues; we’re here to tackle them head-on.",
    bio: [
      "Akash has worked closely with businesses navigating the changing world of ecommerce and digital marketing. From search visibility to customer acquisition and online sales, his experience has given him a firsthand understanding of what merchants struggle with and what they need to grow.",
      "At Growmerce, he brings that industry perspective into product strategy, helping identify the gaps that existing ecommerce technology often overlooks.",
    ],
  },
] as const;

const TEAM = ["p-wave", "p-talk", "e-thinking", "p-point-left", "e-wink"] as const;

const plush = (face: string) => `${PLUSH}/${face}.webp`;

export default function About() {
  return (
    <div className={`${serif.variable} ${t.page}`}>
      {/* Who we are */}
      <Play className={c.hero}>
        <div className={`${t.wrap} ${c.heroIn}`}>
          <div className={c.heroCopy}>
            <Slate>About Growmerce</Slate>
            <h1 className={`${t.h1} ${c.h}`}>
              We&rsquo;re building what ecommerce has been <em>missing</em>
            </h1>
            <p className={c.lede}>Running an online store comes with enough challenges. Finding the right technology shouldn&rsquo;t be another one.</p>
            <p className={c.small}>
              At Growmerce, we believe powerful ecommerce tools should be within reach of every business, not just those with the biggest budgets. That&rsquo;s why we&rsquo;re building practical, accessible technology that solves everyday problems and makes online selling easier.
            </p>
          </div>
          <div className={c.heroArt} aria-hidden>
            <span className={c.sun} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className={c.plush} src={plush("p-point-left")} alt="" width={900} height={900} />
          </div>
        </div>
      </Play>

      {/* Our story: three everyday moments */}
      <Play className={c.story}>
        <div className={t.wrap}>
          <Slate>Our story</Slate>
          <h2 className={`${t.h2} ${c.h} ${c.storyH}`}>
            Most online stores aren&rsquo;t short on <em>ambition</em>.
          </h2>
          <p className={c.storyLine}>They&rsquo;re short on time, resources, and tools that actually make a difference.</p>
          <ul className={c.moments}>
            {MOMENTS.map((m, i) => (
              <li key={m.face} className={c.moment} style={{ "--k": i } as React.CSSProperties}>
                <span className={c.disc} aria-hidden>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={plush(m.face)} alt="" width={900} height={900} loading="lazy" />
                </span>
                <p>{m.line}</p>
              </li>
            ))}
          </ul>
          <p className={c.storyEnd}>These aren&rsquo;t unusual situations. They&rsquo;re everyday realities of running an ecommerce business.</p>
        </div>
      </Play>

      {/* The question */}
      <Play className={c.question} tone="ink">
        <div className={t.wrap}>
          <p className={c.qLead}>And we kept coming back to one question:</p>
          <h2 className={`${c.h} ${c.qH}`}>
            Why should solving these problems be so complicated or <em>expensive</em>?
          </h2>
          <p className={c.qEnd}>That&rsquo;s the thinking behind Growmerce.</p>
        </div>
      </Play>

      {/* Something different */}
      <Play className={c.different}>
        <div className={`${t.wrap} ${c.diffIn}`}>
          <div>
            <h2 className={`${t.h2} ${c.h}`}>
              We wanted to build something <em>different</em>.
            </h2>
            <p className={c.storyLine}>Not another all-in-one platform that promises everything, but individual tools that solve specific problems and fit into the businesses people already run.</p>
            <p className={c.small}>We&rsquo;re starting with product search. But that&rsquo;s only the first challenge we&rsquo;re taking on.</p>
          </div>
          <ul className={c.shelf}>
            {[...REEL_TOOLS].reverse().map((tool) => (
              <li key={tool.key}>
                <Link href={tool.href} className={c.tool}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={tool.art} alt="" width={384} height={384} loading="lazy" data-cut={tool.cut} />
                  <span>{tool.name}</span>
                </Link>
              </li>
            ))}
            <li className={c.next} aria-hidden>
              <span>+</span>
            </li>
          </ul>
        </div>
      </Play>

      {/* Our mission */}
      <Play className={c.mission}>
        <div className={t.wrap}>
          <Slate>Our mission</Slate>
          <p className={c.belief}>We started Growmerce with one belief:</p>
          <h2 className={`${t.h2} ${c.h} ${c.missionH}`}>
            Every online store deserves access to technology that helps it compete, grow, and <em>do more</em>.
          </h2>
          <p className={c.small}>We&rsquo;re making that possible by focusing on three things.</p>
          <ol className={c.pillars}>
            {MISSION.map((m, i) => (
              <li key={m.name} className={c.pillar} style={{ "--k": i } as React.CSSProperties}>
                <span className={c.disc} aria-hidden>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={plush(m.face)} alt="" width={900} height={900} loading="lazy" />
                </span>
                <h3>{m.name}</h3>
                <p>{m.line}</p>
              </li>
            ))}
          </ol>
        </div>
      </Play>

      {/* The founders */}
      <Play className={c.minds}>
        <div className={t.wrap}>
          <h2 className={`${t.slate} ${c.slateH}`}>Meet the minds behind Growmerce</h2>
          <ul className={c.founders}>
            {FOUNDERS.map((f, i) => (
              <li key={f.name} className={c.founder} style={{ "--k": i } as React.CSSProperties}>
                <span className={c.mono} aria-hidden>
                  {f.initials}
                </span>
                <blockquote className={c.quote}>&ldquo;{f.quote}&rdquo;</blockquote>
                <p className={c.who}>
                  <b>{f.name}</b> · {f.role}
                </p>
                {f.bio.map((b) => (
                  <p key={b} className={c.bio}>
                    {b}
                  </p>
                ))}
              </li>
            ))}
          </ul>
        </div>
      </Play>

      {/* The team */}
      <Play className={c.team}>
        <div className={`${t.wrap} ${c.teamIn}`}>
          <div>
            <h2 className={`${t.slate} ${c.slateH}`}>The team behind the progress</h2>
            <p className={c.teamLine}>Behind Growmerce is a team of thinkers, creative minds, designers, and problem-solvers who bring different skills to the table.</p>
          </div>
          <ul className={c.crew} aria-hidden>
            {TEAM.map((face, i) => (
              <li key={face} style={{ "--k": i } as React.CSSProperties}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={plush(face)} alt="" width={900} height={900} loading="lazy" />
              </li>
            ))}
          </ul>
        </div>
      </Play>

      {/* Contact */}
      <div className={c.contactGround}>
        <Play id="contact" className={c.contact} tone="ink">
          <div className={`${t.wrap} ${c.contactIn}`}>
            <div className={c.contactCopy}>
              <p className={`${t.slate} ${c.onWarm}`}>Contact us</p>
              <h2 className={`${t.h2} ${c.h} ${c.contactH}`}>
                Need more <em>information</em>?
              </h2>
            </div>
            <div className={c.contactForm}>
              <ContactForm />
            </div>
          </div>
        </Play>
      </div>
    </div>
  );
}
