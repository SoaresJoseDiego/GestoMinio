import "server-only";
import { createServerClient } from "@supabase/ssr";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { getServerEnv } from "@/lib/env";
import type { Database } from "./database.types";

/** Cliente ligado aos cookies da requisição, usado só para a sessão do funcionário. */
export async function createSessionClient() {
  const cookieStore = await cookies();
  // O cliente lê a hora atual, que não pode ser fixada em uma pré-renderização.
  await io();
  const env = getServerEnv();
  return createServerClient<Database>(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: (cookiesToSet) => {
          try {
            for (const { name, value, options } of cookiesToSet) {
              cookieStore.set(name, value, options);
            }
          } catch {
            // Server Components não gravam cookies; o proxy renova a sessão.
          }
        },
      },
    },
  );
}
