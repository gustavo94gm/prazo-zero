"use client";
import React, { useState, useRef } from 'react';
import { Sidebar } from 'primereact/sidebar';
import { Button } from 'primereact/button';
import { UserButton } from '@clerk/nextjs';
import { Ripple } from 'primereact/ripple';
import Link from 'next/link';
import { Divider } from 'primereact/divider';

const menuItems = [
    { icon: 'pi pi-home', label: 'Página Inicial', href: '/' },
    { icon: 'pi pi-calendar-clock', label: 'Controle de Validade', href: '/controle' },
    { icon: 'pi pi-desktop', label: 'Dashboard', href: '/dashboard' },
    { icon: 'pi pi-question-circle', label: 'Suporte', href: '/suporte' },
    { icon: 'pi pi-exclamation-circle', label: 'Produtos com Maior Taxa de Vencimento', href: '/vencimentos' },
];

export default function Menu() {
    const [visible, setVisible] = useState<boolean>(false);

    const customHeader = (
        <div className="flex align-items-center gap-2">
            <UserButton showName />
        </div>
    );

    return (
        <div className="card flex">
            <Sidebar header={customHeader} visible={visible} onHide={() => setVisible(false)}>
                <div className="overflow-y-auto">
                    <ul className="list-none m-0">
                        <li>
                            <ul className="list-none p-0 m-0 overflow-hidden">
                                {menuItems.map((item, index) => (
                                    <li key={index}>
                                        <Link href={item.href} passHref>
                                            <p className="p-ripple flex align-items-center cursor-pointer p-2 border-round text-700 hover:surface-100 transition-duration-150 transition-colors w-full">
                                                <i className={`${item.icon} mr-2`}></i>
                                                <span className="font-medium">{item.label}</span>
                                                <Ripple />
                                            </p>
                                        </Link>
                                        <Divider type='solid' />
                                    </li>
                                ))}
                            </ul>
                        </li>
                    </ul>
                </div>
            </Sidebar>
            <Button className="size-11" icon="pi pi-bars" onClick={() => setVisible(true)} />
        </div>
    );
}