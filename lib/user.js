import db from "./db";
import sql from "./db";

export async function createUser(email, hashedPassword) {
	const result = await sql`
		INSERT INTO users (email, password)
		VALUES (${email}, ${hashedPassword})
		RETURNING id
	`;
	return result[0].id;
}

export async function getUserByEmail(email) {
	const result = await sql`
		SELECT * FROM users WHERE email = ${email}
	`;
	return result[0]; //
}
