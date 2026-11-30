type EmailBrandProps = { brand: string };

export default function EmailBrand({ brand }: EmailBrandProps) {
  switch (brand) {
    case "DHL Express":
      return (
        <span className="brand-dhl" aria-label="DHL Express">
          <i aria-hidden="true" />
          <strong>DHL</strong>
          <i aria-hidden="true" />
        </span>
      );
    case "amazon":
      return (
        <span className="brand-amazon" aria-label="Amazon">
          amazon
          <svg viewBox="0 0 100 24" aria-hidden="true">
            <path
              d="M8 5q35 23 76 1M74 4l13-1-3 12"
              fill="none"
              stroke="#ff9900"
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      );
    case "apple":
      return (
        <span className="brand-apple">
          <svg viewBox="0 0 32 38" aria-hidden="true">
            <path
              d="M22 1c0 5-3 8-7 8 0-4 3-7 7-8Zm7 25c-1 4-4 11-8 11-2 0-3-2-6-2s-4 2-6 2C4 37 0 27 0 20c0-7 4-11 9-11 3 0 5 2 7 2s4-2 7-2c3 0 6 2 8 4-8 5-6 11-2 13Z"
              fill="currentColor"
            />
          </svg>
          <span>Apple Store</span>
        </span>
      );
    case "Twilio":
      return (
        <span className="brand-twilio">
          <svg viewBox="0 0 40 40" aria-hidden="true">
            <circle cx="20" cy="20" r="17" fill="none" stroke="currentColor" strokeWidth="5" />
            <circle cx="14" cy="14" r="4" fill="currentColor" />
            <circle cx="26" cy="14" r="4" fill="currentColor" />
            <circle cx="14" cy="26" r="4" fill="currentColor" />
            <circle cx="26" cy="26" r="4" fill="currentColor" />
          </svg>
          twilio
        </span>
      );
    case "Microsoft":
      return (
        <span className="brand-microsoft">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path fill="#f25022" d="M0 0h11v11H0z" />
            <path fill="#7fba00" d="M13 0h11v11H13z" />
            <path fill="#00a4ef" d="M0 13h11v11H0z" />
            <path fill="#ffb900" d="M13 13h11v11H13z" />
          </svg>
          Microsoft
        </span>
      );
    case "Google Calendar":
      return (
        <span className="brand-calendar">
          <svg viewBox="0 0 40 40" aria-hidden="true">
            <rect x="3" y="3" width="34" height="34" rx="5" fill="#4285f4" />
            <path fill="#fff" d="M9 11h22v21H9z" />
            <path fill="#34a853" d="M31 11h6v20l-6 6z" />
            <path fill="#fbbc04" d="M9 32h22l-6 5H9z" />
            <path fill="#ea4335" d="M3 25v7l6 5V25z" />
            <text
              x="20"
              y="27"
              textAnchor="middle"
              fontFamily="Arial,sans-serif"
              fontSize="16"
              fill="#1a73e8"
            >
              31
            </text>
          </svg>
          Google Calendar
        </span>
      );
    case "PayPal":
      return (
        <span className="paypal-brand" role="img" aria-label="PayPal">
          <span className="paypal-mark" aria-hidden="true">
            <span>P</span>
          </span>
        </span>
      );
    case "workday":
      return (
        <span className="brand-workday">
          <svg viewBox="0 0 120 30" aria-hidden="true">
            <path
              d="M12 27a50 50 0 0 1 96 0"
              fill="none"
              stroke="#f6a623"
              strokeWidth="6"
              strokeLinecap="round"
            />
          </svg>
          workday
        </span>
      );
    case "Slack":
      return (
        <span className="brand-slack">
          <svg viewBox="0 0 40 40" aria-hidden="true">
            <path d="M15 4v13M4 15h3" stroke="#36c5f0" />
            <path d="M36 15H23M25 4v3" stroke="#2eb67d" />
            <path d="M25 36V23M36 25h-3" stroke="#ecb22e" />
            <path d="M4 25h13M15 36v-3" stroke="#e01e5a" />
          </svg>
          slack
        </span>
      );
    case "T-Mobile":
      return (
        <span className="brand-tmobile">
          T<span aria-hidden="true">··</span>Mobile<span aria-hidden="true">·</span>
        </span>
      );
    case "Salesforce":
      return (
        <span className="brand-salesforce">
          <svg viewBox="0 0 110 75" role="img" aria-label="Salesforce">
            <path
              d="M21 23C16 5 43 0 51 15 67-2 91 6 91 25c27 5 23 43-1 43H23C-6 69-5 28 21 23Z"
              fill="#00a1e0"
            />
            <text
              x="55"
              y="43"
              textAnchor="middle"
              fill="white"
              fontFamily="Arial,sans-serif"
              fontSize="17"
              fontStyle="italic"
            >
              salesforce
            </text>
          </svg>
        </span>
      );
    case "Adobe Acrobat":
      return (
        <span className="brand-adobe">
          <svg viewBox="0 0 32 32" aria-hidden="true">
            <rect width="32" height="32" rx="5" fill="#e1251b" />
            <path
              d="M8 24c6-10 9-22 10-18 2 11 6 15 9 15-10-1-16 1-19 3Z"
              fill="none"
              stroke="#fff"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          </svg>
          Adobe Acrobat
        </span>
      );
    case "Netflix":
      return <span className="brand-netflix">NETFLIX</span>;
    default:
      return <span>{brand}</span>;
  }
}
