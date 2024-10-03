"use client";
import Header from "../components/Header"
import * as Typography from '@/app/components/Typography';
import Formulario from "./Fomulario";

export default function Suporte(): React.JSX.Element {

    return (
        <>
            <Header />
            <div className="px-20 py-14">
                <Typography.H1>Suporte</Typography.H1>
                <Typography.P>
                    Se você tiver alguma dúvida ou problema, entre em contato conosco.
                </Typography.P>
            </div>
            <div className="flex justify-content-center">
                <Formulario />
            </div>
        </>
    )
}