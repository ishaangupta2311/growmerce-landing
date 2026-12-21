import { AlignLeft, GripVertical, Heading1, Image as ImageIcon, Minus, MousePointerClick, ShoppingBag } from "lucide-react";
import { MAILER_MARK } from "../_components/reel";
import EarlyAccess from "../_tools/EarlyAccess";
import { PICKS, STORE } from "./sample";
import m from "./mailer.module.css";

export function Access() {
  return <EarlyAccess tool="GrowMailer" source="growmailer-early-access">Get early access</EarlyAccess>;
}

const blocks = [
  { name: "Heading", Icon: Heading1 },
  { name: "Text", Icon: AlignLeft },
  { name: "Image", Icon: ImageIcon },
  { name: "Products", Icon: ShoppingBag },
  { name: "Button", Icon: MousePointerClick },
  { name: "Divider", Icon: Minus },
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
        <h1>Email and SMS marketing <em>for your store.</em></h1>
        <p className={m.lede}>Campaigns, automations and signup forms in one place, connected to the products you sell.</p>
        <Access />
        <p className={m.stores}>
          Connects to
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <span><img src="/img/logos/shopify-bag.svg" alt="" width={15} height={17} />Shopify</span>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <span><img src="/img/logos/woo-bubble.svg" alt="" width={25} height={15} />WooCommerce</span>
        </p>
      </div>

      <div className={m.stage}>
        <div className={m.window} role="img" aria-label={`The GrowMailer editor. A campaign from the sample store ${STORE.name} is being put together from blocks, with three products picked from the store, addressed to all subscribers and scheduled for Sunday morning.`}>
          <div className={m.bar} aria-hidden>
            <p className={m.doc}><b>{STORE.campaign}</b><span>Draft, saved</span></p>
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
                <p className={m.masthead}>{STORE.name}</p>
                <h3>{STORE.campaign}</h3>
                <p>{STORE.story}</p>
                <div className={m.picked}>
                  <span className={m.tag}><GripVertical size={12} />Products, from your store</span>
                  <ul className={m.picks}>
                    {PICKS.map((p) => (
                      <li key={p.name}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={p.img} width={256} height={256} alt="" />
                        <b>{p.name}</b>
                        <span>{p.price}</span>
                      </li>
                    ))}
                  </ul>
                </div>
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
              <p className={m.field}>{STORE.subject}</p>
              <p className={m.label}>Send</p>
              <p className={m.field}>Sunday, 9:00 am</p>
              <p className={m.toggle}>A/B test the subject<i /></p>
            </div>
          </div>
        </div>

        <div className={m.arrived} aria-hidden>
          <p className={m.label}>In the inbox</p>
          <div>
            <i>K</i>
            <p><b>{STORE.name}</b><span>9:00 am</span></p>
            <p>{STORE.subject}</p>
            <p>{STORE.story}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
