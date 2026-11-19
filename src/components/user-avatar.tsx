import type { User } from "@/types/entity";
import { cn } from "cn";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Typography } from "./ui/typography";

const fallbackColors = [
  "#b54735",
  "#8c4e79",
  "#496b9a",
  "#397968",
  "#8a6429",
  "#5e6096",
];

function getFallbackColor(id: User["id"] | undefined, firstName: string): string {
  const hash = String(id ?? firstName).split("").reduce((value, character) => {
    return (value * 31 + character.charCodeAt(0)) >>> 0;
  }, 0);

  return fallbackColors[hash % fallbackColors.length];
}

type UserAvatarProps = {
  user: Pick<User, "firstName"> & Partial<Pick<User, "id" | "lastName" | "imgUrl">>;
  size?: "sm" | "default" | "lg";
  className?: string;
};

export function UserAvatar({ user, size = "default", className }: UserAvatarProps) {
  const name = [user.firstName, user.lastName].filter(Boolean).join(" ").trim();
  const initial = user.firstName.trim().charAt(0).toUpperCase() || "?";

  return (
    <Avatar size={size} className={cn("@container/user-avatar", className)}>
      {user.imgUrl && <AvatarImage src={user.imgUrl} alt={name || "User"} />}
      <AvatarFallback
        className="text-white"
        style={{
          backgroundColor: getFallbackColor(user.id, user.firstName),
        }}
      >
        <Typography as="span" variant="label-lg" style={{ fontSize: "clamp(0.75rem, 35cqi, 3rem)" }}>{initial}</Typography>
      </AvatarFallback>
    </Avatar>
  );
}
