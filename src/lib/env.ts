import "server-only";
import { z } from "zod";

const serverEnvSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.url(),
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string().min(1),
  SUPABASE_SECRET_KEY: z.string().min(1),
  /** Cabeçalho com o IP do visitante, que a hospedagem sobrescreve. */
  CLIENT_IP_HEADER: z.string().optional(),
  /** Segredo das tarefas agendadas. Vazio, elas ficam desligadas. */
  CRON_SECRET: z.union([z.literal(""), z.string().min(32)]).optional(),
});

/** Lê as variáveis só quando usadas, para que o build não dependa delas. */
export function getServerEnv() {
  const result = serverEnvSchema.safeParse(process.env);
  if (!result.success) {
    const names = result.error.issues.map((issue) => issue.path.join("."));
    throw new Error(`Variáveis de ambiente ausentes ou inválidas: ${names.join(", ")}`);
  }
  return result.data;
}
