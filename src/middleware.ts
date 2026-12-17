import { withAuth } from "next-auth/middleware";

// Every page except the ones listed in "matcher" below requires a logged-in admin.
// If the visitor is not logged in, they are redirected to /login.
export default withAuth({
  pages: { signIn: "/login" },
});

export const config = {
  // Run on everything EXCEPT: login page, auth API, and Next.js static files
  matcher: ["/((?!login|api/auth|_next/static|_next/image|favicon.ico).*)"],
};
