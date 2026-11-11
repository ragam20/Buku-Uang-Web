import { cn } from "cn";
import { Sidebar, SidebarContent, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "../components/ui/sidebar";
import { AppTitle } from "./apptitle";
import { NavLink } from "react-router";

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
  const activeButtonStyle = "focus-visible:ring-0 cursor-pointer inline-flex h-10 gap-2 rounded-none border-2 border-solid text-primary! shadow-[3px_3px_0px_var(--ink)]";
  const baseButtonStyle = "focus-visible:outline-2 focus-visible:ring-[var(--ink)] focus-visible:outline-offset-2 focus-visible:ring-2 rounded-none cursor-pointer h-10 hover:border hover:border-solid hover:rounded-none group-data-[collapsible=icon]:p-0.5!";
  return (
    <Sidebar collapsible="icon" className="p-4 group-data-[collapsible=icon]:p-2">
      <SidebarHeader className="group-data-[collapsible=icon]:p-0">
        <AppTitle titleClassName="text-2xl group-data-[collapsible=icon]:hidden" icClassName="size-8 shrink-0 object-contain" />
      </SidebarHeader>

      <SidebarContent>

        <SidebarMenu className="flex flex-col gap-2 px-2 mt-4 group-data-[collapsible=icon]:px-0">
          {sidebarMenu.map((item) => (
            <SidebarMenuItem key={item.title} className="font-bold w-full text-center cursor-pointer">
              <NavLink
                to={item.path ?? ""}
                end={item.end}
              >
                {({ isActive }) => (
                  <SidebarMenuButton tooltip={item.title} className={isActive ? cn(baseButtonStyle, activeButtonStyle) : baseButtonStyle}>
                    <img src={item.icon} alt="" className="size-7 shrink-0 object-contain" />
                    <span className="text-xl group-data-[collapsible=icon]:sr-only">{item.title}</span>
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
