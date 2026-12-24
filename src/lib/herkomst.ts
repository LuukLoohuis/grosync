/** De bron uit een promotielink (couplecart.nl/?bron=tiktok), voor de trechter in Admin. */
export const leesBron = (search = window.location.search): string | undefined => {
  const bron = new URLSearchParams(search).get('bron')?.toLowerCase() ?? '';
  return /^[a-z0-9_-]{1,30}$/.test(bron) ? bron : undefined;
};
