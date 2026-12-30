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
  description: "Growmerce builds AI-powered assistants that help shoppers find products, answer questions, and handle everyday shopping interactions, without requiring merchants to manage every step.",
  path: "/about",
});

/* The owner's About Us content (Dec 2026), word for word, in the site's
   film language: one idea per scene, a sun, the plush. The document's team
   photos, names and titles are still to come, so the plush crew stands in. */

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
  { face: "role/customer-confused", say: "A shopper can’t find a product that’s already available." },
  { face: "e-confused", say: "Another has a question but no one to answer it." },
  { face: "role/owner-overwhelmed", say: "A store owner spends hours reviewing data instead of focusing on the business." },
] as const;

const MISSION = [
  { name: "Make Technology Accessible", text: "You shouldn’t need a large budget or an extensive technical team to improve your store. We’re bringing advanced ecommerce capabilities within reach of businesses of every size." },
  {
    name: "Build Tools That Handle the Work",
    text: "Merchants have enough responsibilities already. We create assistants that can take care of supported shopping tasks, from finding products to answering questions, without requiring constant manual attention.",
  },
  { name: "Give Businesses More Room to Grow", text: "The less time merchants spend managing routine tasks, the more attention they can give to customers, business decisions, and new opportunities." },
] as const;

const FOUNDERS = [
  {
    name: "Ishaan Gupta",
    role: "Founder & AI Product Manager",
    initials: "IG",
    bio: [
      "Ishaan is the product-building mind behind Growmerce. Having developed Growsearch, he’s now working on additional tools that can take on everyday shopping tasks without requiring someone to manage each interaction.",
      "His focus is on creating technology that doesn’t just understand a problem but can help resolve it.",
    ],
    quote: "I don’t think merchants need another tool they have to learn and manage. They need technology that can actually take work off their hands. That’s what we’re trying to build with Growmerce.",
  },
  {
    name: "Akash Gupta",
    role: "Co-founder & Ecommerce Strategist",
    initials: "AG",
    bio: [
      "With more than two decades of experience in SEO, digital marketing, and ecommerce, Akash has worked closely with businesses through changing technologies, customer expectations, and online shopping trends.",
      "He’s seen firsthand how even promising software can become another responsibility for store owners.",
      "At Growmerce, Akash brings that industry knowledge into product strategy, helping identify the problems merchants deal with and the tasks that could be handled more efficiently.",
    ],
    quote: "I’ve worked with ecommerce businesses long enough to know that adding more software doesn’t always solve the problem. Store owners need fewer things to worry about. We’re building Growmerce with that in mind.",
  },
] as const;

const CREW = ["role/team-thinker", "role/team-creative", "role/team-designer", "role/team-builder"] as const;

/** The shelf runs in the order the tools were built: "Starting with search". */
const SHELF = (["search", "agent", "work"] as const).map((key) => REEL_TOOLS.find((t) => t.key === key)!);

export default function About() {
  return (
    <div className={`${serif.variable} ${t.page}`}>
      {/* We're building what ecommerce has been missing */}
      <Play className={`${c.scene} ${c.split} ${c.hero}`}>
        <div className={`${t.wrap} ${c.splitIn}`}>
          <div className={c.words}>
            <Slate>About Growmerce</Slate>
            <h1 className={`${t.h1} ${c.h} ${c.title}`}>
              We&rsquo;re Building What Ecommerce Has Been <em>Missing</em>
            </h1>
            <p className={c.lead}>Running an online store is already a full-time job. Managing complicated technology on top of it shouldn&rsquo;t be.</p>
            <p className={c.p}>
              At Growmerce, we&rsquo;re building AI-powered assistants that do more than offer features. They help shoppers find products, answer questions, and handle everyday shopping interactions, without requiring merchants to manage every step.
            </p>
            <p className={c.p}>Our goal is simple: give online stores technology that gets the work done, not more work to do.</p>
          </div>
          <div className={c.art} aria-hidden>
            <span className={c.lowSun} />
            <Toy face="p-wave" fill={0.72} lazy={false} />
          </div>
        </div>
      </Play>

      {/* Our story: three everyday moments */}
      <Play className={`${c.scene} ${c.story}`}>
        <div className={`${t.wrap} ${c.top}`}>
          <Slate>Our Story</Slate>
          <h2 className={`${t.h2} ${c.h} ${c.title}`}>
            We Saw the Problems. We Wanted to Build the <em>Solutions</em>.
          </h2>
          <p className={`${c.line} ${c.wide}`}>
            For years, ecommerce businesses have been promised tools that make running a store easier. Yet many merchants still find themselves managing multiple systems, learning complicated software, and hiring people to handle tasks technology should handle.
          </p>
        </div>
        <div className={c.stage}>
          <ul className={c.stuck}>
            {STUCK.map((s, i) => (
              <li key={s.face} style={{ "--k": i } as CSSProperties}>
                <p className={c.say}>{s.say}</p>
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
          <p className={c.qLead}>We&rsquo;ve seen how these everyday challenges affect online stores. And they led us to one question:</p>
          <h2 className={`${c.h} ${c.qH}`}>
            What if technology could handle <em>more of the work</em> instead of giving merchants more to manage?
          </h2>
        </div>
      </Play>

      {/* Where it began */}
      <Play className={`${c.scene} ${c.different}`}>
        <div className={`${t.wrap} ${c.top}`}>
          <h2 className={`${t.h2} ${c.h} ${c.title}`}>
            That&rsquo;s where Growmerce <em>began</em>.
          </h2>
          <p className={`${c.line} ${c.wide}`}>We started by building Growsearch to help stores understand what shoppers are looking for and connect them with relevant products.</p>
          <p className={`${c.line} ${c.wide}`}>Now, with Growmerce Agent, we&rsquo;re taking that idea further by bringing conversational shopping assistance to online stores. And we&rsquo;re not stopping there.</p>
          <p className={`${c.line} ${c.wide} ${c.strong}`}>Every product we build starts with the same question: What can we take off a merchant&rsquo;s plate?</p>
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
      <Play className={`${c.scene} ${c.split} ${c.mission}`}>
        <div className={`${t.wrap} ${c.splitIn}`}>
          <div className={c.words}>
            <Slate>Our Mission</Slate>
            <h2 className={`${t.h2} ${c.h} ${c.title}`}>
              Less to Manage. More Room to <em>Grow</em>.
            </h2>
            <p className={c.lead}>We believe every online store deserves technology that doesn&rsquo;t just support the business but actively helps it run.</p>
            <p className={c.p}>Our mission is built around three commitments.</p>
          </div>
          <div className={c.art} aria-hidden>
            <span className={c.lowSun} />
            <Toy face="role/owner-thumbs-up" fill={0.72} />
          </div>
          <ol className={c.pillars}>
            {MISSION.map((m, i) => (
              <li key={m.name} style={{ "--k": i } as CSSProperties}>
                <span aria-hidden>{i + 1}</span>
                <h3>{m.name}</h3>
                <p>{m.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </Play>

      {/* The founders, and the team */}
      <Play className={`${c.scene} ${c.minds}`}>
        <div className={t.wrap}>
          <Slate>Meet the Minds Behind Growmerce</Slate>
          <h2 className={`${t.h2} ${c.h} ${c.title}`}>
            Years of Ecommerce Experience. A New Way of <em>Getting Things Done</em>.
          </h2>
          <p className={c.p}>Growmerce brings together two perspectives: firsthand knowledge of the challenges ecommerce businesses face and the expertise to turn those challenges into working products.</p>
          <ul className={c.founders}>
            {FOUNDERS.map((f, i) => (
              <li key={f.name} style={{ "--k": i } as CSSProperties}>
                <div className={c.who}>
                  <span className={c.mono} aria-hidden>
                    {f.initials}
                  </span>
                  <div>
                    <h3>{f.name}</h3>
                    <p>{f.role}</p>
                  </div>
                </div>
                <blockquote className={c.quote}>&ldquo;{f.quote}&rdquo;</blockquote>
                {f.bio.map((b) => (
                  <p key={b} className={c.p}>
                    {b}
                  </p>
                ))}
              </li>
            ))}
          </ul>
          <div className={c.team}>
            <div>
              <h3 className={`${c.h} ${c.teamH}`}>
                The Team Behind the <em>Progress</em>
              </h3>
              <p className={c.p}>Behind Growmerce is a team of product builders, developers, designers, strategists, and creative thinkers working toward one shared goal: making everyday ecommerce tasks easier to handle.</p>
              <p className={c.p}>From developing new capabilities to improving the smallest product details, our team builds technology merchants can put to work without unnecessary complexity.</p>
            </div>
            <ul className={c.crew} aria-hidden>
              {CREW.map((face, i) => (
                <li key={face} style={{ "--k": i } as CSSProperties}>
                  <Toy face={face} fill={0.9} />
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Play>

      {/* Where we're headed */}
      <Play className={`${c.scene} ${c.split} ${c.headed}`}>
        <div className={`${t.wrap} ${c.splitIn}`}>
          <div className={c.words}>
            <Slate>Where We&rsquo;re Headed</Slate>
            <h2 className={`${t.h2} ${c.h} ${c.title}`}>
              We&rsquo;re Building More Than a Collection of <em>Tools</em>.
            </h2>
            <p className={c.p}>
              We started with search and shopping assistance. Our bigger ambition is to build a growing team of intelligent assistants that can handle more of the everyday work involved in running an online store.
            </p>
            <p className={c.p}>Not another complicated system to manage. Not another dashboard that creates more tasks.</p>
            <p className={c.p}>Technology that works alongside your business and does the jobs it&rsquo;s built to do.</p>
            <p className={c.lead}>There&rsquo;s still plenty to improve in ecommerce. And we&rsquo;re just getting started.</p>
          </div>
          <div className={c.art} aria-hidden>
            <span className={c.lowSun} />
            <Toy face="p-hop" fill={0.72} />
          </div>
        </div>
      </Play>

      {/* Contact */}
      <div className={c.contactGround}>
        <Play id="contact" className={c.contact} tone="ink">
          <div className={`${t.wrap} ${c.contactIn}`}>
            <div className={c.contactCopy}>
              <h2 className={`${t.h2} ${c.h} ${c.contactH}`}>
                Have a Question? <em>Let&rsquo;s Talk.</em>
              </h2>
              <p className={c.contactP}>Whether you&rsquo;re looking for a better way to run your store, interested in our products, or exploring a partnership, we&rsquo;d love to hear from you.</p>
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
