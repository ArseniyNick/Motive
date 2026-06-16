import NextAuth from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import { query } from '@/lib/db';
import bcrypt from 'bcrypt';
import { User as NextAuthUser } from 'next-auth';

export const authOptions = {
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials): Promise<NextAuthUser | null> {
        if (!credentials?.email || !credentials.password) {
          return null;
        }

        try {
          const userResult = await query('SELECT * FROM users WHERE email = @email', { email: credentials.email });

          if (!userResult || userResult.length === 0) {
            console.log("User not found");
            return null;
          }

          const user = userResult[0];

          const passwordsMatch = await bcrypt.compare(credentials.password, user.password_hash);

          if (!passwordsMatch) {
            console.log("Password mismatch");
            return null;
          }

          // Return user object that NextAuth expects
          return {
            id: user.id.toString(),
            name: user.name,
            email: user.email,
          };

        } catch (error) {
          console.error("Authorize error:", error);
          return null;
        }
      }
    })
  ],
  session: {
    strategy: 'jwt' as const,
  },
  callbacks: {
    async jwt({ token, user }: { token: any, user?: NextAuthUser }) {
      if (user) {
        token.id = user.id;
        token.name = user.name;
      }
      return token;
    },
    async session({ session, token }: { session: any, token: any }) {
      if (token) {
        session.user.id = token.id;
        session.user.name = token.name;
      }
      return session;
    },
  },
  pages: {
    signIn: '/login',
  },
  secret: process.env.NEXTAUTH_SECRET,
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
