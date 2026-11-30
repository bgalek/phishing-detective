import type { OrderDetails } from "../data/levels";

type OrderSummaryProps = { details: OrderDetails };

export default function OrderSummary({ details }: OrderSummaryProps) {
  return (
    <section className="order-summary" aria-labelledby="order-summary-title">
      <div className="order-summary-header">
        <span className="order-summary-brand">{details.brand}</span>
        <span className="order-summary-status">{details.status}</span>
      </div>
      <h3 id="order-summary-title">Order details</h3>
      <p className="order-summary-number">Order #{details.orderNumber}</p>
      <ul className="order-summary-items">
        {details.items.map(function renderItem(item) {
          return (
            <li key={item.name}>
              <span>
                <strong>{item.name}</strong>
                <small>{item.detail}</small>
              </span>
              <strong>{item.amount}</strong>
            </li>
          );
        })}
      </ul>
      <div className="order-summary-footer">
        <span>{details.fulfillment}</span>
        <span>
          <small>Order total</small>
          <strong>{details.total}</strong>
        </span>
      </div>
    </section>
  );
}
