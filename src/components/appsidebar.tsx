import { cn } from "cn";
import { Sidebar, SidebarContent, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "../components/ui/sidebar";
import { AppTitle } from "./apptitle";
import { NavLink } from "react-router";

export type SidebarItem = {
  title: string;
  path: string;
  end?: boolean;
};

type AppSidebarProps = {
  sidebarMenu: SidebarItem[]
};
export const AppSidebar = ({ sidebarMenu }: AppSidebarProps) => {
  const activeButtonStyle = "focus-visible:ring-0 cursor-pointer hover:bg-primary! bg-primary! inline-flex h-10 cursor-pointer gap-2 rounded-none border-2 border-solid text-ink shadow-[3px_3px_0px_var(--ink)]";
  const baseButtonStyle = "focus-visible:outline-2 focus-visible:ring-[var(--ink)] focus-visible:outline-offset-2 focus-visible:ring-2 rounded-none cursor-pointer h-10 hover:border hover:border-solid hover:rounded-none";
  return (
    <Sidebar className="p-4">
      <SidebarHeader><AppTitle titleClassName="text-2xl" /></SidebarHeader>

      <SidebarContent>

        <SidebarMenu className="flex flex-col gap-2 px-2 mt-4">
          {sidebarMenu.map((item) => (
            <SidebarMenuItem key={item.title} className="font-bold w-full text-center cursor-pointer">
              <NavLink
                to={item.path ?? ""}
                end={item.end}
              >
                {({ isActive }) => (
                  <SidebarMenuButton tooltip={item.title} className={isActive ? cn(baseButtonStyle, activeButtonStyle) : baseButtonStyle}>
                    <p className="text-xl">{item.title}</p>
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
