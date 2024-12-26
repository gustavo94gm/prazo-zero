import { Button } from "@/components/ui/button";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { LuMoon, LuBell } from "react-icons/lu";

export default function Header() {
  return (
    <header className="w-full">
      <div className="flex items-center justify-between w-full border-b-2 shadow-md px-2 py-1">
        <div className="flex items-center">
          <SidebarTrigger className="py-5 px-5" variant='outline' />
        </div>
        <div className="flex gap-1">
          <Button variant="outline">
            <LuMoon /> <p className="max-sm:hidden">Tema</p>
          </Button>
          <Button variant="outline">
            <LuBell /> <p className="max-sm:hidden">Notificações</p>
          </Button>
        </div>
      </div>
    </header>
  );
}
