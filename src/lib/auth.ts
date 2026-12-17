import { getServerSession, type NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

// Auth.js (NextAuth v4) configuration: simple email + password admin login.
export const authOptions: NextAuthOptions = {
  // "jwt" = the login is stored in a signed cookie, no session table needed.
  session: { strategy: "jwt", maxAge: 60 * 60 * 8 }, // 8 hours
  pages: { signIn: "/login" },
  providers: [
    CredentialsProvider({
      name: "Admin login",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        const admin = await prisma.adminUser.findUnique({
          where: { email: credentials.email.toLowerCase().trim() },
        });
        if (!admin) return null;

        // Compare the typed password with the stored bcrypt hash
        const passwordIsCorrect = await bcrypt.compare(credentials.password, admin.passwordHash);
        if (!passwordIsCorrect) return null;

        return { id: admin.id, name: admin.name, email: admin.email };
      },
    }),
  ],
};

/** Use at the top of every Server Action: stops anyone who is not logged in. */
export async function requireAdmin() {
  const session = await getServerSession(authOptions);
  if (!session) throw new Error("Unauthorized");
  return session;
}
