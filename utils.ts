export const getFaviconUrl = (url: string, size: number = 64): string | null => {
  try {
    const urlObject = new URL(url);
    if (!urlObject.protocol.startsWith('http')) {
        return null;
    }
    const domain = urlObject.hostname;
    return `https://www.google.com/s2/favicons?sz=${size}&domain_url=${domain}`;
  } catch (error) {
    console.error("Invalid URL for favicon:", url);
    return null;
  }
};

export const isValidUrl = (urlString: string): boolean => {
  if (!urlString) return false;
  let url;
  try {
    // First, try parsing the URL as is.
    url = new URL(urlString);
  } catch (_) {
    // If it fails, it might be missing a protocol. Prepend one and try again.
    try {
      url = new URL(`https://${urlString}`);
    } catch (e) {
      // If it still fails, it's not a valid URL.
      return false;
    }
  }
  // Ensure the protocol is http or https and the hostname contains a dot,
  // which is a good heuristic for a valid top-level domain.
  return (url.protocol === "http:" || url.protocol === "https:") && url.hostname.includes('.');
};