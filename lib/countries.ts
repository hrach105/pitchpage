// ISO 3166-1 alpha-2 codes shown in profile and directory filters.
export const COUNTRY_CODES = [
  "US", "GB", "CA", "AU", "NZ", "IE", "DE", "FR", "ES", "IT", "PT", "NL", "BE", "CH", "AT", "SE", "NO", "DK", "FI",
  "PL", "CZ", "RO", "GR", "UA", "AM", "GE", "AZ", "KZ", "TR", "IL", "AE", "SA", "QA", "EG", "MA", "NG", "KE", "ZA",
  "IN", "PK", "BD", "LK", "ID", "MY", "SG", "TH", "VN", "PH", "JP", "KR", "CN", "HK", "TW", "BR", "AR", "MX", "CO",
  "CL", "PE", "RU",
];

const names = typeof Intl !== "undefined" && "DisplayNames" in Intl ? new Intl.DisplayNames(["en"], { type: "region" }) : null;

export const countryName = (code: string | null | undefined) => (code ? names?.of(code) ?? code : "");

export const COUNTRIES = COUNTRY_CODES.map((code) => ({ code, name: countryName(code) })).sort((a, b) =>
  a.name.localeCompare(b.name)
);

export const flag = (code: string | null | undefined) =>
  code && /^[A-Z]{2}$/.test(code) ? String.fromCodePoint(...[...code].map((c) => 0x1f1a5 + c.charCodeAt(0))) : "";
