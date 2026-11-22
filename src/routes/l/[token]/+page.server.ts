import { error, redirect } from '@sveltejs/kit';
import { eq } from 'drizzle-orm';
import { db, schema } from '#lib/server/db/index.ts';
import { isRateLimited, loginMember, recordFailure } from '#lib/server/auth.ts';
import type { PageServerLoad } from './$types';

/** Personal sign-in link: `/l/<token>` logs this browser in as the member and opens the party. */
export const load: PageServerLoad = (event) => {
	event.setHeaders({ 'referrer-policy': 'no-referrer', 'cache-control': 'no-store' });
	if (isRateLimited(event, 'link')) error(429, 'rate_limited');
	const token = event.params.token;
	const member = token
		? db.select().from(schema.members).where(eq(schema.members.loginToken, token)).get()
		: undefined;
	if (!member || member.isAdmin) {
		recordFailure(event, 'link');
		error(404, 'link_invalid');
	}
	loginMember(event.cookies, member);
	redirect(303, `/p/${member.partyId}`);
};
