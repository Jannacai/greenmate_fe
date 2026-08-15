import { headers } from 'next/headers';

/**
 * Server Action có header Next-Action — được phép `cookies().set` / xóa cookie.
 * Server Component render (page GET) thì không.
 *
 * @returns {Promise<boolean>}
 */
export async function isServerActionRequest() {
  const h = await headers();
  return Boolean(h.get('Next-Action') ?? h.get('next-action'));
}
