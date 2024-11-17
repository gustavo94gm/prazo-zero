import Menu from "@/app/(protected)/components/Sidebar";
import { Button } from "primereact/button";

export default function Header() {

    return (
        <div className="flex border-b-2 shadow-md px-2 pt-1 pb-1">
            <Menu />
            <div className="ml-auto gap-1 flex">
                <Button className="size-11" icon="pi pi-moon" />
                <Button className="size-11" icon="pi pi-bell" />
            </div>
        </div>
    )
}