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
import { ChevronsUpDown, LogOut, UserRound } from "lucide-react";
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

  return (
    <Sidebar collapsible="icon" className="p-4 group-data-[collapsible=icon]:px-1">
      <SidebarHeader className="items-stretch group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:p-0">
        <AppTitle titleClassName="group-data-[collapsible=icon]:hidden" icClassName="size-8 shrink-0 object-contain" />
        <div className="my-1 h-px w-full bg-border" />
        {profile && (
          <>
            <DropdownMenu>
              <DropdownMenuTrigger
                aria-label={`Open user menu for ${profile.firstName}`}
                className="flex min-h-12 min-w-0 cursor-pointer items-center gap-3 hover:underline hover:underline-offset-4 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <UserAvatar user={profile} size="default" />
                <Typography as="span" variant="label-lg" className="truncate font-semibold group-data-[collapsible=icon]:hidden">
                  {truncateText(profile.firstName)}
                </Typography>
                <ChevronsUpDown className="ml-auto size-4 shrink-0 group-data-[collapsible=icon]:hidden" aria-hidden="true" />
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
            <div className="mt-1 h-px w-full bg-border" />
          </>
        )}
      </SidebarHeader>

      <SidebarContent className="group-data-[collapsible=icon]:overflow-y-auto">
        <SidebarMenu className="flex flex-col gap-3 p-2 group-data-[collapsible=icon]:px-1">
          {sidebarMenu.map((item) => (
            <SidebarMenuItem key={item.title} className="w-full text-center cursor-pointer">
              <SidebarMenuButton
                render={<NavLink to={item.path ?? ""} end={item.end} />}
                tooltip={item.title}
                className="h-12 gap-3 border-2 border-transparent hover:bg-ink/5 focus-visible:ring-2 focus-visible:ring-ink aria-[current=page]:border-ink aria-[current=page]:bg-primary aria-[current=page]:text-ink aria-[current=page]:shadow-control group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0!"
              >
                <img src={item.icon} alt="" className="size-6 shrink-0 object-contain" />
                <Typography as="span" variant="title-md" className="group-data-[collapsible=icon]:sr-only">{item.title}</Typography>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
    </Sidebar>
  );
};
