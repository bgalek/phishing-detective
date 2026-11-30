import type { Level } from "../data/levels";
import InspectionButton from "./InspectionButton";

type SenderVerificationProps = { verification: NonNullable<Level["senderVerification"]> };

export default function SenderVerification({ verification }: SenderVerificationProps) {
  return (
    <InspectionButton
      className="sender-verification"
      label={`Verified sender: ${verification.organization}`}
      content={`The mail provider verified ${verification.organization}’s sending domain (${verification.domain}) and brand logo using ${verification.method}. This identifies the sender; it does not guarantee that every message is safe.`}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="m12 2 3 2 3 .5.5 3L21 12l-2.5 4.5-.5 3-3 .5-3 2-3-2-3-.5-.5-3L3 12l2.5-4.5.5-3 3-.5Z"
          fill="currentColor"
        />
        <path d="m8 12 3 3 5-6" fill="none" stroke="#fff" strokeWidth="2" />
      </svg>
      <span>Verified sender</span>
    </InspectionButton>
  );
}
