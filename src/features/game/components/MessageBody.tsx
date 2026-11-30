import type { Clue, Level } from "../data/levels";
import BrandMark from "./BrandMark";
import BrowserPrompt from "./BrowserPrompt";
import DriveShareNotice from "./DriveShareNotice";
import HighlightedText from "./HighlightedText";
import MailLink from "./MailLink";
import OrderSummary from "./OrderSummary";
import PaymentNotice from "./PaymentNotice";

type MessageBodyProps = { level: Level; clues: Clue[] };

export default function MessageBody({ level, clues }: MessageBodyProps) {
  if (level.paymentDetails)
    return <PaymentNotice level={level} details={level.paymentDetails} clues={clues} />;
  const presentation = level.presentation;
  if (presentation?.kind === "document") return <DriveShareNotice level={level} clues={clues} />;

  return (
    <article
      className={
        presentation
          ? `email-notice email-${presentation.kind}`
          : level.orderDetails
            ? "order-email"
            : "personal-email"
      }
    >
      {presentation && (
        <header className="email-notice-header">
          <span className="email-brand">
            {presentation.kind === "game" && <BrandMark />}
            {presentation.brand}
          </span>
          <h3>{presentation.heading}</h3>
          <p>{presentation.detail}</p>
          {presentation.facts && (
            <dl className="email-facts">
              {presentation.facts.map(function renderFact(fact) {
                return (
                  <div key={fact.label}>
                    <dt>{fact.label}</dt>
                    <dd>{fact.value}</dd>
                  </div>
                );
              })}
            </dl>
          )}
        </header>
      )}
      {presentation?.kind === "voicemail" && (
        <div className="voice-waveform" aria-hidden="true">
          <span>▶</span>
          {[12, 24, 38, 18, 30, 44, 24, 16, 36, 28, 40, 18, 30, 22, 12].map(
            function renderBar(height, index) {
              return <i key={index} style={{ height }} />;
            },
          )}
          <span>00:38</span>
        </div>
      )}
      <div className="email-copy">
        {level.body.map(function renderParagraph(paragraph, paragraphIndex) {
          const parts = paragraph.split(/(\{\{link:\d+\}\})/g);
          return (
            <p key={paragraphIndex}>
              {parts.map(function renderPart(part, partIndex) {
                const match = part.match(/^\{\{link:(\d+)\}\}$/);
                return match ? (
                  <MailLink key={partIndex} level={level} index={Number(match[1])} clues={clues} />
                ) : (
                  <HighlightedText key={partIndex} value={part} clues={clues} area="body" />
                );
              })}
            </p>
          );
        })}
      </div>
      {level.orderDetails && <OrderSummary details={level.orderDetails} />}
      {level.browserPrompt && <BrowserPrompt clues={clues} />}
      <p className="message-signoff">{level.signature}</p>
    </article>
  );
}
