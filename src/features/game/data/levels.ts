import levelData from "./levels.json";

export type Clue = {
  area: "sender" | "subject" | "body" | "link" | "browserPrompt";
  text?: string;
  index?: number;
  note: string;
};

export type OrderDetails = {
  brand: string;
  orderNumber: string;
  status: string;
  items: { name: string; detail: string; amount: string }[];
  fulfillment: string;
  total: string;
};

export type PaymentDetails = {
  amount: string;
  merchant: string;
  transactionNumber: string;
  transactionDate: string;
};

export type EmailPresentation = {
  kind:
    | "document"
    | "parcel"
    | "voicemail"
    | "security"
    | "calendar"
    | "recruitment"
    | "event"
    | "invoice"
    | "workspace"
    | "consent"
    | "game";
  brand: string;
  heading: string;
  detail: string;
  facts?: { label: string; value: string }[];
};

export type Level = {
  id: string;
  difficulty: string;
  presentation?: EmailPresentation;
  sender: string;
  senderEmail: string;
  subject: string;
  receivedAt: string;
  body: string[];
  signature: string;
  links: { label: string; url: string }[];
  isPhishing: boolean;
  explanation: string;
  takeawayTitle: string;
  signals: string[];
  clues?: Clue[];
  orderDetails?: OrderDetails;
  paymentDetails?: PaymentDetails;
  browserPrompt?: boolean;
};

function readClue(clue: { area: string; text?: string; index?: number; note: string }): Clue {
  const { area } = clue;
  if (
    area !== "sender" &&
    area !== "subject" &&
    area !== "body" &&
    area !== "link" &&
    area !== "browserPrompt"
  ) {
    throw new Error(`Unknown clue area: ${area}`);
  }
  return { ...clue, area };
}

function readPresentation(presentation: {
  kind: string;
  brand: string;
  heading: string;
  detail: string;
  facts?: { label: string; value: string }[];
}): EmailPresentation {
  const { kind } = presentation;
  if (
    kind !== "document" &&
    kind !== "parcel" &&
    kind !== "voicemail" &&
    kind !== "security" &&
    kind !== "calendar" &&
    kind !== "recruitment" &&
    kind !== "event" &&
    kind !== "invoice" &&
    kind !== "workspace" &&
    kind !== "consent" &&
    kind !== "game"
  ) {
    throw new Error(`Unknown email presentation: ${kind}`);
  }
  return { ...presentation, kind };
}

// JSON imports widen string literals; validate clue areas instead of using a type assertion.
export const levels: Level[] = levelData.map(function readLevel(level) {
  return {
    ...level,
    clues: level.clues?.map(readClue),
    presentation: level.presentation ? readPresentation(level.presentation) : undefined,
  };
});
