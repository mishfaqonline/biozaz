// CSP mode is controlled by env only. Default is report-only when unset.
export const isCspEnforced = (envValue = process.env.CSP_ENFORCE) => envValue === "1";

export const getCspHeaderName = (envValue = process.env.CSP_ENFORCE) =>
  isCspEnforced(envValue) ? "Content-Security-Policy" : "Content-Security-Policy-Report-Only";
