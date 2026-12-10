import { regexes } from "zod"

export { cn } from "cn"

export function getLoginIdentifierType(identifier: string): "email" | "username" {
  return regexes.email.test(identifier.trim()) ? "email" : "username"
}

export function truncateText(text: string, maxLength: number = 10) {
  return text.length > maxLength ? `${text.slice(0, maxLength)}...` : text
}
