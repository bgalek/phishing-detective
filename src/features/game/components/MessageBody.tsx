import type { Clue, Level } from "../data/levels";
import BrowserPrompt from "./BrowserPrompt";
import DriveShareNotice from "./DriveShareNotice";
import EmailBrand from "./EmailBrand";
import EmailCopy from "./EmailCopy";
import EmailFacts from "./EmailFacts";
import OrderNotice from "./OrderNotice";
import ParcelNotice from "./ParcelNotice";
import PaymentNotice from "./PaymentNotice";

type MessageBodyProps = { level: Level; clues: Clue[] };

export default function MessageBody({ level, clues }: MessageBodyProps) {
  if (level.paymentDetails)
    return <PaymentNotice level={level} details={level.paymentDetails} clues={clues} />;
  if (level.orderDetails)
    return <OrderNotice level={level} details={level.orderDetails} clues={clues} />;
  const presentation = level.presentation;
  if (presentation?.kind === "document") return <DriveShareNotice level={level} clues={clues} />;
  if (presentation?.kind === "parcel") return <ParcelNotice level={level} clues={clues} />;

  return (
    <article
      className={presentation ? `email-notice email-${presentation.kind}` : "personal-email"}
    >
      {presentation && (
        <header className="email-notice-header">
          {presentation.kind === "game" ? (
            <span className="email-error-mark" aria-hidden="true">
              !
            </span>
          ) : (
            <span className="email-brand">
              <EmailBrand brand={presentation.brand} />
            </span>
          )}
          <h3>{presentation.heading}</h3>
          <p>{presentation.detail}</p>
          {presentation.kind !== "consent" && <EmailFacts facts={presentation.facts} />}
        </header>
      )}
      {presentation?.kind === "voicemail" && (
        <div className="voice-waveform" aria-label="Voice recording preview, 38 seconds">
          <span aria-hidden="true">▶</span>
          {[12, 24, 38, 18, 30, 44, 24, 16, 36, 28, 40, 18, 30, 22, 12].map(
            function renderBar(height, index) {
              return <i aria-hidden="true" key={index} style={{ height }} />;
            },
          )}
          <span>00:38</span>
        </div>
      )}
      {presentation?.kind === "consent" && (
        <section className="consent-permissions" aria-label="Microsoft permission request preview">
          <EmailBrand brand="Microsoft" />
          <h4>{presentation.brand} wants to access your account</h4>
          <p>Publisher not verified</p>
          <EmailFacts facts={presentation.facts} />
        </section>
      )}
      <EmailCopy level={level} clues={clues} />
      {level.browserPrompt && <BrowserPrompt level={level} clues={clues} />}
      {presentation?.kind !== "game" && <p className="message-signoff">{level.signature}</p>}
    </article>
  );
}
