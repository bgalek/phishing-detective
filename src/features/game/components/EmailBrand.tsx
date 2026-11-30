type BrandAsset = {
  file: string;
  width: number;
  height: number;
  caption?: string;
};

const brandAssets: Record<string, BrandAsset> = {
  "DHL Express": { file: "dhl", width: 156, height: 26 },
  amazon: { file: "amazon", width: 144, height: 72 },
  apple: { file: "apple", width: 23, height: 28, caption: "Apple Store" },
  Twilio: { file: "twilio", width: 126, height: 38 },
  Microsoft: { file: "microsoft", width: 148, height: 32 },
  Jira: { file: "jira", width: 32, height: 32, caption: "Jira" },
  "Google Calendar": {
    file: "google-calendar",
    width: 36,
    height: 39,
    caption: "Google Calendar",
  },
  PayPal: { file: "paypal", width: 40, height: 47 },
  workday: { file: "workday", width: 144, height: 72 },
  Slack: { file: "slack", width: 128, height: 33 },
  "T-Mobile": { file: "tmobile", width: 34, height: 34, caption: "T-Mobile" },
  Salesforce: { file: "salesforce", width: 110, height: 77 },
  "Adobe Acrobat": { file: "adobe-acrobat", width: 32, height: 32, caption: "Adobe Acrobat" },
  Netflix: { file: "netflix", width: 148, height: 40 },
};

type EmailBrandProps = { brand: string };

export default function EmailBrand({ brand }: EmailBrandProps) {
  const asset = brandAssets[brand];
  if (!asset) return <span>{brand}</span>;
  return (
    <span
      className={`email-brand-logo brand-${asset.file} ${brand === "PayPal" ? "paypal-brand" : ""}`}
    >
      <img
        src={`${import.meta.env.BASE_URL}brands/${asset.file}.svg`}
        width={asset.width}
        height={asset.height}
        alt={asset.caption ? "" : brand}
      />
      {asset.caption && <span>{asset.caption}</span>}
    </span>
  );
}
