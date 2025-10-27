import { cookies } from "next/headers";
import { Lucia } from "lucia";

import pool from "./db";

import sql from "./db";
import { PostgresJsAdapter } from "@lucia-auth/adapter-postgresql";

const cookieStore = await cookies();

const adapter = new PostgresJsAdapter(sql, {
	user: "users",
	session: "sessions",
});

const lucia = new Lucia(adapter, {
	sessionCookie: {
		expires: false,
		attributes: {
			secure: process.env.NODE_ENV === "production",
		},
	},
});

export async function createAuthSession(userId) {
	const session = await lucia.createSession(userId, {});
	const sessionCookie = lucia.createSessionCookie(session.id);
	cookieStore.set(
		sessionCookie.name,
		sessionCookie.value,
		sessionCookie.attributes
	);
}

export async function verifyAuth() {
	const sessionCookie = cookieStore.get(lucia.sessionCookieName);

	if (!sessionCookie) {
		return {
			user: null,
			session: null,
		};
	}

	const sessionId = sessionCookie.value;

	if (!sessionId) {
		return {
			user: null,
			session: null,
		};
	}

	const result = await lucia.validateSession(sessionId);

	try {
		if (result.session && result.session.fresh) {
			const sessionCookie = lucia.createSessionCookie(result.session.id);
			cookies().set(
				sessionCookie.name,
				sessionCookie.value,
				sessionCookie.attributes
			);
		}
		if (!result.session) {
			const sessionCookie = lucia.createBlankSessionCookie();
			cookies().set(
				sessionCookie.name,
				sessionCookie.value,
				sessionCookie.attributes
			);
		}
	} catch {}

	return result;
}

export async function destroySession() {
	const { session } = await verifyAuth();
	if (!session) {
		return {
			error: "Unauthorized!",
		};
	}

	await lucia.invalidateSession(session.id);

	const sessionCookie = lucia.createBlankSessionCookie();
	cookies().set(
		sessionCookie.name,
		sessionCookie.value,
		sessionCookie.attributes
	);
}
