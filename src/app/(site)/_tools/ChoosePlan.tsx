"use client";

import Link from "next/link";
import { useRef } from "react";
import type { Plan } from "@/lib/pricing-plans";
import { PLAN_BUY_URL } from "@/lib/site-urls";
import { ArrowIcon } from "../_components/icons";
import { reelHref } from "../_components/reel";
import { serif } from "../_components/fonts";
import s from "./choose.module.css";

/**
 * Pick a plan, then the platform. A plan costs and allows the same on
 * Shopify and WooCommerce, so the plans are one list; the plan's button
 * opens one question, where the store is, and each answer goes to where that
 * platform installs it: Shopify to the App Store listing, which bills and
 * starts the plan's trial, if it has one; WooCommerce to /woocommerce with
 * this plan already picked.
 */
export default function ChoosePlan({ plan, className = "", label = `Choose ${plan.name}` }: { plan: Plan; className?: string; label?: string }) {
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
                <img src="/img/logos/shopify-bag.svg" alt="" width={24} height={27} />
              </span>
              <span className={s.body}>
                <b>Shopify</b>
                {plan.trial ? <span>{plan.trial}-day free trial</span> : null}
              </span>
              <ArrowIcon />
            </a>
            <Link className={s.way} href={`${reelHref.wooAccount}?plan=${encodeURIComponent(plan.name)}`} prefetch={false}>
              <span className={s.logo}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/img/logos/woo-bubble.svg" alt="" width={35} height={21} />
              </span>
              <span className={s.body}>
                <b>WooCommerce</b>
              </span>
              <ArrowIcon />
            </Link>
          </div>
        </div>
      </dialog>
    </>
  );
}
