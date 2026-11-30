type EmailFactsProps = { facts?: { label: string; value: string }[] };

export default function EmailFacts({ facts }: EmailFactsProps) {
  if (!facts?.length) return null;
  return (
    <dl className="email-facts">
      {facts.map(function renderFact(fact) {
        return (
          <div key={fact.label}>
            <dt>{fact.label}</dt>
            <dd>{fact.value}</dd>
          </div>
        );
      })}
    </dl>
  );
}
