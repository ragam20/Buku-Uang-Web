import * as z from "zod";

const EnvSchema = z.object({
  BASE_API_URL: z.string(),
  GOOGLE_CLIENT_ID: z.string(),
});

const createEnv = () => {
  const envVars = Object.entries(import.meta.env).reduce<
    Record<string, string>
  >((acc, curr) => {
    const [key, value] = curr;
    if (key.startsWith("VITE_APP_")) {
      acc[key.replace("VITE_APP_", "")] = value;
    }
    return acc;
  }, {});

  const parsedEnv = EnvSchema.safeParse(envVars)

  if (!parsedEnv.success) {
    throw new Error(`
      Invalid env provide. 
      The following variables are missing or invalid:
      ${Object.entries(parsedEnv.error.flatten().fieldErrors).map(([k, v]) => {
      return `- ${k}: ${v}`
    }).join("\n")}
    `);
  }

  return parsedEnv.data;
}

export const env = createEnv();
