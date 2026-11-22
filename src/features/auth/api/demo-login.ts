import { currencies, loadDummyProfile, saveDummyProfile } from "@/lib/dummy"

export function initializeDemoProfile(identifier: string, type: "email" | "username") {
  if (loadDummyProfile()) return

  const isEmail = type === "email"
  saveDummyProfile({
    firstName: isEmail ? identifier.slice(0, identifier.indexOf("@")) : identifier,
    currency: currencies[0],
    ...(isEmail ? { email: identifier, isEmailVerified: true } : { username: identifier }),
  })
}
