import type { Clue, Level, PaymentDetails } from "../data/levels";
import MailLink from "./MailLink";

type PaymentNoticeProps = { level: Level; details: PaymentDetails; clues: Clue[] };

export default function PaymentNotice({ level, details, clues }: PaymentNoticeProps) {
  return (
    <article className="paypal-email" aria-labelledby="payment-title">
      <div className="paypal-brand">
        <span className="paypal-mark" aria-hidden="true">
          <span>P</span>
        </span>
      </div>
      <h3 id="payment-title">
        You sent <strong>{details.amount}</strong> to <strong>{details.merchant}</strong>
      </h3>
      <MailLink level={level} index={0} clues={clues} className="payment-cta" />
      <dl className="payment-details" aria-label="Transaction details">
        <div>
          <dt>Transaction number</dt>
          <dd>{details.transactionNumber}</dd>
        </div>
        <div>
          <dt>Transaction date</dt>
          <dd>{details.transactionDate}</dd>
        </div>
        <div>
          <dt>Merchant</dt>
          <dd>{details.merchant}</dd>
        </div>
        <div>
          <dt>Amount</dt>
          <dd>{details.amount}</dd>
        </div>
      </dl>
      <p className="paypal-support">
        If you don&apos;t recognize this payment, review your account activity.
      </p>
      <p className="paypal-footer">PayPal · The safer, easier way to pay</p>
    </article>
  );
}
