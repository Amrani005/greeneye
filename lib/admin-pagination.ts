export const ADMIN_PAGE_SIZE = 25;

export function parseAdminPage(value?: string) {
  const page = Number(value);
  return Number.isSafeInteger(page) && page > 0 && page <= 10_000 ? page : 1;
}
