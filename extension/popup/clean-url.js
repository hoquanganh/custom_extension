const TRACKING = /^(utm_\w+|fbclid|gclid|gbraid|wbraid|dclid|msclkid|ttclid|yclid|igshid|mc_cid|mc_eid|_ga|_gl|zarsrc)$/i;

export function cleanUrl(link) {
  const url = new URL(link);
  for (const key of [...url.searchParams.keys()]) if (TRACKING.test(key)) url.searchParams.delete(key);
  return url.href;
}
