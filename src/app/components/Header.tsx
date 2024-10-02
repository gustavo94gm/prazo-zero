import Menu from "./Sidebar";
import { Button } from "primereact/button";

export default function Header() {

    return (
        <div className="flex bg-gray-50 px-2 pt-1">
            <Menu />
            <div className="ml-auto">
                <Button icon="pi pi-moon" />
                <Button icon="pi pi-bell" />
            </div>
        </div>
    )
}