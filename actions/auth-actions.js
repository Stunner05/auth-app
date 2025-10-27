"use server";
import { redirect } from "next/navigation";
import { hashUserPassword, verifyPassword } from "@/lib/hash";
import { createUser, getUserByEmail } from "@/lib/user";
import { createAuthSession, destroySession } from "@/lib/auth";

export async function signup(prevState, formData) {
	const email = formData.get("email");
	const password = formData.get("password");

	let errors = {};
	if (!email.includes("@")) errors.email = "Invalid email.";
	if (password.trim().length < 8)
		errors.password = "Password must be at least 8 characters.";

	if (Object.keys(errors).length > 0) return { errors };

	const hashedPassword = await hashUserPassword(password);

	try {
		const id = await createUser(email, hashedPassword);
		await createAuthSession(id);
		redirect("/training");
	} catch (error) {
		if (error.code === "23505") {
			return { errors: { email: "Email already exists." } };
		}
		throw error;
	}
}

export async function login(prevState, formData) {
	const email = formData.get("email");
	const password = formData.get("password");

	const existingUser = await getUserByEmail(email);
	if (!existingUser) {
		return {
			errors: { email: "Invalid credentials." },
		};
	}

	const isValid = await verifyPassword(existingUser.password, password);
	if (!isValid) {
		return {
			errors: { password: "Invalid credentials." },
		};
	}

	await createAuthSession(existingUser.id);
	redirect("/training");
}

export async function logout() {
	await destroySession();
	redirect("/");
}
