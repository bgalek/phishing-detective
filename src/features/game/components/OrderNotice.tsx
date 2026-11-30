import type { Clue, Level, OrderDetails } from "../data/levels";
import EmailBrand from "./EmailBrand";
import EmailCopy from "./EmailCopy";
import OrderSummary from "./OrderSummary";

type OrderNoticeProps = { level: Level; details: OrderDetails; clues: Clue[] };

export default function OrderNotice({ level, details, clues }: OrderNoticeProps) {
  return (
    <article className={`order-email order-email-${details.brand}`}>
      <header className="order-masthead">
        <EmailBrand brand={details.brand} />
        <span>{details.brand === "amazon" ? "Your Orders" : "Order pickup"}</span>
      </header>
      <div className="order-content">
        <h3 className="order-heading">{level.subject}</h3>
        <p className="order-arrival">{details.fulfillment}</p>
        <div className="order-shipping-progress" aria-hidden="true">
          <i />
          <span />
          <i />
          <span />
          <i />
        </div>
        <EmailCopy level={level} clues={clues} />
        <OrderSummary details={details} />
      </div>
      <footer className="order-email-footer">{level.signature}</footer>
    </article>
  );
}
