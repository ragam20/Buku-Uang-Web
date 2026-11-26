import { cn } from "cn";
import { Sidebar, SidebarContent, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "../components/ui/sidebar";
import { AppTitle } from "./apptitle";
import { NavLink, useNavigate } from "react-router";
import { useMutation } from "@tanstack/react-query";
import { UserAvatar } from "./user-avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { LogOut, UserRound } from "lucide-react";
import { useUser } from "@/hooks/use-user";
import { revokeAuthSession } from "@/lib/axios";
import { paths } from "@/config/path";
import { truncateText } from "@/lib/utils";
import { Typography } from "./ui/typography";

export type SidebarItem = {
  title: string;
  path: string;
  icon: string;
  end?: boolean;
};

type AppSidebarProps = {
  sidebarMenu: SidebarItem[]
};
export const AppSidebar = ({ sidebarMenu }: AppSidebarProps) => {
  const navigate = useNavigate();
  const { data: profile } = useUser();
  const logout = useMutation({
    mutationFn: revokeAuthSession,
    networkMode: "always",
    onSuccess: () => navigate(paths.auth.login.path, { replace: true, state: { loggedOut: true } }),
  });
  const activeButtonStyle = "focus-visible:ring-0 cursor-pointer inline-flex h-10 gap-2 rounded-none border-2 border-solid text-primary! shadow-[3px_3px_0px_var(--ink)]";
  const baseButtonStyle = "focus-visible:outline-2 focus-visible:ring-[var(--ink)] focus-visible:outline-offset-2 focus-visible:ring-2 rounded-none cursor-pointer h-10 hover:border hover:border-solid hover:rounded-none group-data-[collapsible=icon]:p-0.5!";
  return (
    <Sidebar collapsible="icon" className="p-4 group-data-[collapsible=icon]:p-2">
      <SidebarHeader className="items-stretch group-data-[collapsible=icon]:p-0">
        <AppTitle titleClassName="group-data-[collapsible=icon]:hidden" icClassName="size-8 shrink-0 object-contain" />
        <div className="h-0.5 my-2 w-full bg-border" />
        {profile && (
          <>
            <DropdownMenu>
              <DropdownMenuTrigger
                aria-label={`Open user menu for ${profile.firstName}`}
                className="flex line-clamp-1 self-start items-center gap-2 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <UserAvatar user={profile} size="default" />
                <Typography as="span" variant="label-lg" className="group-data-[collapsible=icon]:hidden">
                  {truncateText(profile.firstName)}
                </Typography>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" side="bottom" className="w-40">
                <DropdownMenuItem onClick={() => navigate(paths.app.profile.path)}>
                  <UserRound />
                  Profile
                </DropdownMenuItem>
                <DropdownMenuItem
                  variant="destructive"
                  disabled={logout.isPending}
                  onClick={() => logout.mutate()}
                >
                  <LogOut />
                  {logout.isPending ? "Logging out…" : "Logout"}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            {logout.isError && (
              <Typography as="p" variant="body-sm" role="alert" className="text-destructive">
                Could not log out. Try again.
              </Typography>
            )}
            <div className="h-0.5 mt-2 w-full bg-border" />
          </>
        )}
      </SidebarHeader>

      <SidebarContent>

        <SidebarMenu className="flex flex-col gap-2 px-2 mt-4 group-data-[collapsible=icon]:px-0">
          {sidebarMenu.map((item) => (
            <SidebarMenuItem key={item.title} className="w-full text-center cursor-pointer">
              <NavLink
                to={item.path ?? ""}
                end={item.end}
              >
                {({ isActive }) => (
                  <SidebarMenuButton tooltip={item.title} className={isActive ? cn(baseButtonStyle, activeButtonStyle) : baseButtonStyle}>
                    <img src={item.icon} alt="" className="size-7 shrink-0 object-contain" />
                    <Typography as="span" variant="title-md" className="group-data-[collapsible=icon]:sr-only">{item.title}</Typography>
                  </SidebarMenuButton>
                )}
              </NavLink>

            </SidebarMenuItem>
          ))
          }
        </SidebarMenu >
      </SidebarContent >
    </Sidebar >
  );
};
