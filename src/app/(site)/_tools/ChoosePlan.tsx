"use client";

import Link from "next/link";
import { useRef } from "react";
import { PLAN_BUY_URL } from "@/lib/site-urls";
import { ArrowIcon } from "../_components/icons";
import { reelHref } from "../_components/reel";
import { serif } from "../_components/fonts";
import s from "./choose.module.css";

/** One Growsearch plan, as both platforms sell it (see plan-choices.ts). */
export type PlanChoice = {
  name: string;
  monthly: number;
  /** What a month allows on Shopify. */
  shopify: string;
  /** What a month allows on WooCommerce, when the billing service said. */
  woo: string | null;
  /** WooCommerce checkout is off on this deployment. */
  wooSoon: boolean;
};

const SHOPIFY = { src: "/img/logos/shopify-bag.svg", w: 15, h: 17 };
const WOO = { src: "/img/logos/woo-bubble.svg", w: 25, h: 15 };

/** A plan's allowance on each platform, each beside its platform's logo. */
export function Allowance({ plan, className = "" }: { plan: PlanChoice; className?: string }) {
  return (
    <ul className={`${s.allow} ${className}`}>
      <li>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={SHOPIFY.src} alt="Shopify:" width={SHOPIFY.w} height={SHOPIFY.h} />
        {plan.shopify}
      </li>
      {plan.woo ? (
        <li>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={WOO.src} alt="WooCommerce:" width={WOO.w} height={WOO.h} />
          {plan.woo}
        </li>
      ) : null}
    </ul>
  );
}

/**
 * Pick a plan, then the platform: the plan's button opens one question,
 * where the store is, and each answer goes to where that platform installs
 * it. Shopify to the App Store listing, which bills and starts the trial;
 * WooCommerce to /woocommerce with this plan already picked.
 */
export default function ChoosePlan({ plan, className = "", label = `Choose ${plan.name}` }: { plan: PlanChoice; className?: string; label?: string }) {
  const sheet = useRef<HTMLDialogElement>(null);
  const close = () => sheet.current?.close();
  return (
    <>
      <button type="button" className={className} onClick={() => sheet.current?.showModal()} aria-haspopup="dialog">
        {label}
        <ArrowIcon />
      </button>
      <dialog
        ref={sheet}
        className={`${serif.variable} ${s.sheet}`}
        aria-labelledby={`pick-${plan.name}`}
        onClick={(e) => {
          // A click on the backdrop lands on the dialog itself.
          if (e.target === e.currentTarget) close();
        }}
      >
        <div className={s.in}>
          <button type="button" className={s.x} onClick={close} aria-label="Close">
            <svg viewBox="0 0 24 24" aria-hidden>
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
          <p className={s.plan}>
            {plan.name} · ${plan.monthly} a month
          </p>
          <h2 id={`pick-${plan.name}`} className={s.h}>
            Where’s your <em>store</em>?
          </h2>
          <div className={s.ways}>
            <a className={s.way} href={PLAN_BUY_URL} target="_blank" rel="noopener noreferrer" onClick={close}>
              <span className={s.logo}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={SHOPIFY.src} alt="" width={SHOPIFY.w * 1.6} height={SHOPIFY.h * 1.6} />
              </span>
              <span className={s.body}>
                <b>Shopify</b>
                <span>{plan.shopify}</span>
                <i>14 days free</i>
              </span>
              <ArrowIcon />
            </a>
            <Link className={s.way} href={`${reelHref.wooAccount}?plan=${encodeURIComponent(plan.name)}`} prefetch={false}>
              <span className={s.logo}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={WOO.src} alt="" width={WOO.w * 1.4} height={WOO.h * 1.4} />
              </span>
              <span className={s.body}>
                <b>WooCommerce</b>
                {plan.woo ? <span>{plan.woo}</span> : plan.wooSoon ? <span>Checkout opens soon</span> : null}
              </span>
              <ArrowIcon />
            </Link>
          </div>
        </div>
      </dialog>
    </>
  );
}
