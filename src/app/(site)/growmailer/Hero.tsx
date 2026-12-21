import { AlignLeft, Columns2, GripVertical, Heading1, Image as ImageIcon, Minus, MousePointerClick } from "lucide-react";
import { MAILER_MARK } from "../_components/reel";
import EarlyAccess from "../_tools/EarlyAccess";
import { ISSUE } from "./sample";
import m from "./mailer.module.css";

export function Access() {
  return <EarlyAccess tool="GrowMailer" source="growmailer-early-access">Get early access</EarlyAccess>;
}

const blocks = [
  { name: "Heading", Icon: Heading1 },
  { name: "Text", Icon: AlignLeft },
  { name: "Image", Icon: ImageIcon },
  { name: "Button", Icon: MousePointerClick },
  { name: "Divider", Icon: Minus },
  { name: "Columns", Icon: Columns2 },
];

/** The opening: what it is, the way in, and the composer with the email it sends. */
export default function Hero() {
  return (
    <section className={m.hero} data-em-tone="bone">
      <div className={m.intro}>
        <p className={m.brand}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={MAILER_MARK} width={36} height={36} alt="" />
          GrowMailer <span>Early access</span>
        </p>
        <h1>Email campaigns and newsletters, <em>simply sent.</em></h1>
        <p className={m.lede}>Design an email, choose who gets it and see how it did. For any business with a list to write to.</p>
        <Access />
      </div>

      <div className={m.stage}>
        <div className={m.window} role="img" aria-label={`The GrowMailer editor. A newsletter called ${ISSUE.name} is being put together from blocks, addressed to all subscribers and scheduled for Sunday morning.`}>
          <div className={m.bar} aria-hidden>
            <p className={m.doc}><b>{ISSUE.name}</b><span>Draft, saved</span></p>
            <p className={m.actions}><span>Preview</span><span data-solid>Schedule</span></p>
          </div>
          <div className={m.work} aria-hidden>
            <div className={m.rail}>
              <p className={m.label}>Blocks</p>
              <ul>
                {blocks.map(({ name, Icon }) => (
                  <li key={name} data-lifted={name === "Button" ? "" : undefined}><Icon size={15} strokeWidth={1.75} />{name}</li>
                ))}
              </ul>
            </div>

            <div className={m.canvas}>
              <div className={m.email}>
                <p className={m.masthead}>{ISSUE.name}</p>
                <div className={m.picked}>
                  <span className={m.tag}><GripVertical size={12} />Image</span>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={ISSUE.art} width={1200} height={490} alt="" />
                </div>
                <h3>{ISSUE.title}</h3>
                <p>{ISSUE.story}</p>
                <div className={m.drop}>
                  <span className={m.chip}><MousePointerClick size={15} strokeWidth={1.75} />Button</span>
                </div>
                <p className={m.fine}>Unsubscribe · Update preferences</p>
              </div>
            </div>

            <div className={m.send}>
              <p className={m.label}>To</p>
              <p className={m.field}><i />All subscribers</p>
              <p className={m.label}>Subject</p>
              <p className={m.field}>{ISSUE.subject}</p>
              <p className={m.label}>Send</p>
              <p className={m.field}>Sunday, 9:00 am</p>
              <p className={m.toggle}>A/B test the subject<i /></p>
            </div>
          </div>
        </div>

        <div className={m.arrived} aria-hidden>
          <p className={m.label}>In the inbox</p>
          <div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={ISSUE.art} width={40} height={40} alt="" />
            <p><b>{ISSUE.name}</b><span>9:00 am</span></p>
            <p>{ISSUE.subject}</p>
            <p>{ISSUE.story}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
