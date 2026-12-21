import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

export function VietnamFlagIcon({ className = "h-5 w-7", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 30 20"
      fill="none"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <rect width="30" height="20" rx="1.5" fill="#DA251D" />
      <path
        d="M15 4.2l1.39 4.27h4.49l-3.63 2.64 1.39 4.27L15 12.74l-3.64 2.64 1.39-4.27-3.63-2.64h4.49L15 4.2z"
        fill="#FFCD00"
      />
    </svg>
  );
}

export function UkFlagIcon({ className = "h-5 w-7", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 30 20"
      fill="none"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <defs>
        <clipPath id="uk-flag-clip">
          <rect width="30" height="20" rx="1.5" />
        </clipPath>
      </defs>
      <g clipPath="url(#uk-flag-clip)">
        <rect width="30" height="20" fill="#012169" />
        <path
          d="M0 0L30 20M30 0L0 20"
          stroke="#FFFFFF"
          strokeWidth="4"
        />
        <path
          d="M0 0L30 20M30 0L0 20"
          stroke="#C8102E"
          strokeWidth="2.2"
        />
        <path
          d="M15 0V20M0 10H30"
          stroke="#FFFFFF"
          strokeWidth="6.4"
        />
        <path
          d="M15 0V20M0 10H30"
          stroke="#C8102E"
          strokeWidth="3.6"
        />
      </g>
    </svg>
  );
}

export function ZaloIcon({ className = "h-9 w-9", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <rect width="48" height="48" rx="11" fill="#0068FF" />
      <path
        d="M24 9C15.16 9 8 15.27 8 23c0 4.02 1.94 7.64 5.04 10.19L11.5 39l6.29-2.82C19.74 36.71 21.83 37 24 37c8.84 0 16-6.27 16-14S32.84 9 24 9z"
        fill="#FFFFFF"
      />
      <text
        x="24"
        y="27"
        textAnchor="middle"
        fill="#0068FF"
        fontSize="11.5"
        fontWeight="800"
        fontFamily="Arial, Helvetica, sans-serif"
        letterSpacing="-0.3"
      >
        Zalo
      </text>
    </svg>
  );
}

export function FacebookIcon({ className = "h-4 w-4", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.87.24-1.46 1.49-1.46h1.59V4.46c-.28-.04-1.22-.12-2.32-.12-2.3 0-3.87 1.4-3.87 3.98v2.18H7.8v3h2.59V21h3.11z" />
    </svg>
  );
}

export function YoutubeIcon({ className = "h-4 w-4", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path d="M21.58 7.19a2.51 2.51 0 0 0-1.77-1.77C18.25 5 12 5 12 5s-6.25 0-7.81.42a2.51 2.51 0 0 0-1.77 1.77C2 8.75 2 12 2 12s0 3.25.42 4.81a2.51 2.51 0 0 0 1.77 1.77C5.75 19 12 19 12 19s6.25 0 7.81-.42a2.51 2.51 0 0 0 1.77-1.77C22 15.25 22 12 22 12s0-3.25-.42-4.81zM10 15V9l5.2 3L10 15z" />
    </svg>
  );
}
