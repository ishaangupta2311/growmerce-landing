import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties } from "react";
import { pageMetadata } from "@/lib/page-metadata";
import ContactForm from "../_components/ContactForm";
import { serif } from "../_components/fonts";
import { ProductTile } from "../_components/ProductsMenu";
import { REEL_TOOLS } from "../_components/reel";
import { PLUSH, Slate } from "../_tools/bits";
import Play from "../_tools/Play";
import t from "../_tools/tools.module.css";
import c from "./about.module.css";

export const metadata: Metadata = pageMetadata({
  title: "About Growmerce",
  description: "We're building what ecommerce has been missing: powerful ecommerce tools, within reach of every business.",
  path: "/about",
});

/* The owner's About Us content (Dec 2026), cut to a few words a screen in
   the site's film language: one idea per scene, a sun, the plush. */

/* Who each toy is shows in what it wears: the shopper a beanie and a
   phone, the store owner an apron, our team the headset (role/, made
   from the kit's photos at the owner's request, Dec 2026). */

/* Where the toy's body sits in each photo (the middle of its mass, as a
   share of the photo), so a toy can be centred on a sun however its arms
   and props stick out. Measured from the cutouts' alpha. */
const BODY: Record<string, [number, number]> = {
  "p-wave": [0.483, 0.499],
  "role/customer-confused": [0.498, 0.523],
  "role/owner-worried": [0.487, 0.488],
  "role/owner-overwhelmed": [0.485, 0.48],
  "role/owner-thumbs-up": [0.505, 0.482],
  "role/team-thinker": [0.502, 0.504],
  "role/team-designer": [0.497, 0.511],
  "role/team-builder": [0.479, 0.51],
  "role/team-creative": [0.524, 0.51],
};

/** A plush photo centred on the middle of its square box, the toy `fill` of the box's height. */
function Toy({ face, fill = 0.74, className = "", lazy = true }: { face: string; fill?: number; className?: string; lazy?: boolean }) {
  const [mx, my] = BODY[face] ?? [0.5, 0.5];
  const w = (fill / 0.72) * 100; // the toy is ~72% of its photo's height
  const style = { width: `${w}%`, left: `${50 - mx * w}%`, top: `${50 - my * w}%` } as CSSProperties;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img className={`${c.toy} ${className}`} style={style} src={`${PLUSH}/${face}.webp`} alt="" width={900} height={900} loading={lazy ? "lazy" : undefined} />
  );
}

const STUCK = [
  { face: "role/customer-confused", who: "A shopper", say: "Can’t find it." },
  { face: "role/owner-worried", who: "A store owner", say: "Why aren’t they buying?" },
  { face: "role/owner-overwhelmed", who: "A store owner", say: "Too many tools." },
] as const;

const MISSION = ["Great technology, for everyone", "Take the hard out of ecommerce", "Room to grow"] as const;

const FOUNDERS = [
  { name: "Ishaan Gupta", role: "Founder", initials: "IG", quote: "The real challenge isn’t advancing technology. It’s making sure it tackles the problems people actually face." },
  { name: "Akash Gupta", role: "Co-founder", initials: "AG", quote: "Two decades with ecommerce businesses. We’re here to tackle their problems head-on." },
] as const;

const CREW = ["role/team-thinker", "role/team-creative", "role/team-designer", "role/team-builder"] as const;

/** The shelf runs in the order the tools were built: "Starting with search". */
const SHELF = (["search", "agent", "work"] as const).map((key) => REEL_TOOLS.find((t) => t.key === key)!);

export default function About() {
  return (
    <div className={`${serif.variable} ${t.page}`}>
      {/* We're building what ecommerce has been missing */}
      <Play className={`${c.scene} ${c.hero}`}>
        <div className={`${t.wrap} ${c.top}`}>
          <Slate>About Growmerce</Slate>
          <h1 className={`${t.h1} ${c.h} ${c.title}`}>
            We&rsquo;re building what ecommerce has been <em>missing</em>
          </h1>
          <p className={c.line}>Powerful ecommerce tools, within reach of every business.</p>
        </div>
        <div className={c.heroStage} aria-hidden>
          <span className={c.lowSun} />
          <Toy face="p-wave" fill={0.7} lazy={false} />
        </div>
      </Play>

      {/* Our story: three everyday moments */}
      <Play className={`${c.scene} ${c.story}`}>
        <div className={`${t.wrap} ${c.top}`}>
          <Slate>Our story</Slate>
          <h2 className={`${t.h2} ${c.h} ${c.title}`}>
            Most stores aren&rsquo;t short on <em>ambition</em>.
          </h2>
          <p className={c.line}>They&rsquo;re short on time, resources, and tools that actually make a difference.</p>
        </div>
        <div className={c.stage}>
          <ul className={c.stuck}>
            {STUCK.map((s, i) => (
              <li key={s.face} style={{ "--k": i } as CSSProperties}>
                <p className={c.say}>
                  <span className={t.sr}>{s.who}: </span>
                  {s.say}
                </p>
                <span className={c.box} aria-hidden>
                  <Toy face={s.face} fill={0.86} />
                </span>
              </li>
            ))}
          </ul>
        </div>
      </Play>

      {/* The question */}
      <Play className={`${c.scene} ${c.question}`} tone="ink">
        <div className={`${t.wrap} ${c.top}`}>
          <p className={c.qLead}>The question we kept coming back to</p>
          <h2 className={`${c.h} ${c.qH}`}>
            Why should solving these problems be so complicated or <em>expensive</em>?
          </h2>
        </div>
      </Play>

      {/* Something different */}
      <Play className={`${c.scene} ${c.different}`}>
        <div className={`${t.wrap} ${c.top}`}>
          <Slate>So we built something different</Slate>
          <h2 className={`${t.h2} ${c.h} ${c.title}`}>
            Not another <span className={c.keep}>all-in-one</span> <em>platform</em>.
          </h2>
          <p className={c.line}>One tool for each problem. Starting with search.</p>
        </div>
        <div className={c.stage}>
          <ul className={c.shelf}>
            {SHELF.map((tool) => (
              <li key={tool.key}>
                <Link href={tool.href} className={c.tool}>
                  <ProductTile tool={tool} />
                  <span>{tool.name}</span>
                </Link>
              </li>
            ))}
            <li className={c.next} aria-hidden>
              <span className={c.slot}>+</span>
              <span>Next</span>
            </li>
          </ul>
        </div>
      </Play>

      {/* Our mission */}
      <Play className={`${c.scene} ${c.mission}`}>
        <div className={`${t.wrap} ${c.missionIn}`}>
          <div>
            <Slate>Our mission</Slate>
            <h2 className={`${t.h2} ${c.h} ${c.missionH}`}>
              Every online store deserves technology that helps it <em>grow</em>.
            </h2>
            <ol className={c.pillars}>
              {MISSION.map((m, i) => (
                <li key={m} style={{ "--k": i } as CSSProperties}>
                  <span aria-hidden>{String(i + 1).padStart(2, "0")}</span>
                  {m}
                </li>
              ))}
            </ol>
          </div>
          <div className={c.missionArt} aria-hidden>
            <span className={c.lowSun} />
            <Toy face="role/owner-thumbs-up" fill={0.72} />
          </div>
        </div>
      </Play>

      {/* The founders, and the team */}
      <Play className={`${c.scene} ${c.minds}`}>
        <div className={t.wrap}>
          <h2 className={`${t.slate} ${c.slateH}`}>The minds behind Growmerce</h2>
          <ul className={c.founders}>
            {FOUNDERS.map((f, i) => (
              <li key={f.name} style={{ "--k": i } as CSSProperties}>
                <span className={c.mono} aria-hidden>
                  {f.initials}
                </span>
                <blockquote className={c.quote}>&ldquo;{f.quote}&rdquo;</blockquote>
                <p className={c.who}>
                  <b>{f.name}</b> · {f.role}
                </p>
              </li>
            ))}
          </ul>
          <div className={c.team}>
            <ul className={c.crew} aria-hidden>
              {CREW.map((face, i) => (
                <li key={face} style={{ "--k": i } as CSSProperties}>
                  <Toy face={face} fill={0.9} />
                </li>
              ))}
            </ul>
            <p className={c.teamLine}>And a team of thinkers, designers and problem-solvers.</p>
          </div>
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
