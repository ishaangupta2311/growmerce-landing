import styles from "../../phone.module.css";

/**
 * What the phone beside the contact form shows: the message as it is written,
 * then the confirmation once it is sent.
 */
export default function ContactScreen({ name, message, sent }: { name: string; message: string; sent: boolean }) {
  const first = name.trim().split(/\s+/)[0] ?? "";
  return (
    <div className={styles.screen} aria-hidden>
      <div className={styles.sbar}>
        <span>9:41</span>
        <span className={styles.batt} />
      </div>
      {sent ? (
        <div className={styles.cDone}>
          <div className={styles.cTick}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="m5 12.5 4.5 4.5L19 7.5" />
            </svg>
          </div>
          <h3>Sent{first ? `, ${first}` : ""}.</h3>
          <p>A person replies, usually the founder.</p>
        </div>
      ) : (
        <div className={styles.cDraft}>
          <div className={styles.cHead}>
            <span>To</span>
            <b>Growmerce</b>
          </div>
          <div className={styles.cBody}>
            {message.trim() ? message : <span className={styles.cHint}>Your message appears here as you write it.</span>}
          </div>
          <div className={styles.cFrom}>{first ? `— ${first}` : ""}</div>
        </div>
      )}
    </div>
  );
}
