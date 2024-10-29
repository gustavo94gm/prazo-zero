"use client";
import Header from "../components/Header";
import TabelaProdutos from "./Tabela";

export default function ControleDeValidade() {

    return (
        <>
            <Header />
            <div className="flex flex-col gap-4 px-20 py-14">
                <h1>Controle de Validade</h1>
                <TabelaProdutos />
            </div>
        </>
    );
}
