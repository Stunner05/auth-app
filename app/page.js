export const dynamic = "force-dynamic";

import AuthForm from "@/components/auth-form";

export default async function Home({ searchParams }) {
	// ✅ Unwrap the searchParams Promise
	const params = await searchParams;
	const formMode = params.mode || "login";

	return <AuthForm mode={formMode} />;
}
