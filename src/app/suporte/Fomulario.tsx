import * as Typography from '@/app/components/Typography';
import { useState } from "react";
import { InputText } from "primereact/inputtext";
import { FloatLabel } from "primereact/floatlabel";
import { Calendar } from 'primereact/calendar';
import { Nullable } from "primereact/ts-helpers";
import { addLocale } from 'primereact/api';
import { InputTextarea } from "primereact/inputtextarea";
import { useUser } from '@clerk/nextjs';
import { Toast } from 'primereact/toast';
import { FileUpload } from 'primereact/fileupload';

export default function Formulario(): React.JSX.Element {
    const [nomeDeUsuario, setnomeDeUsuario] = useState<string>('');
    const [dates, setDates] = useState<Nullable<(Date | null)[]>>(null);
    const [mensagem, setMensagem] = useState<string>('');
    const { user } = useUser()

    addLocale('pt-br', {
        firstDayOfWeek: 0,
        dayNames: ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'],
        dayNamesShort: ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'],
        dayNamesMin: ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'],
        monthNames: ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'],
        monthNamesShort: ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'],
        today: 'Hoje',
        clear: 'Limpar',
    });

    console.log(user?.id)

    return (
        <div className="w-screen flex items-center justify-center flex-col gap-10">
            <div className='flex flex-col w-[30rem]'>
                <label htmlFor="username"><Typography.P className='pl-2'>Nome de Usuário</Typography.P></label>
                <InputText value={user?.fullName} id="username" placeholder="Nome de usuário" />
                <small id="nomeDeUsuario">
                    <Typography.Blockquote>Naturalmente, o Nome de Usuário é colocado automaticamente com base em seu Login, esse nome pode ser editável.</Typography.Blockquote>
                </small>
            </div>
            <div className='flex flex-col w-[30rem]'>
                <label htmlFor="birth_date"><Typography.P className='pl-2'>Período em que o problema aconteceu</Typography.P></label>
                <Calendar className='w-[30rem]' showButtonBar showIcon dateFormat='dd/mm/yy' inputId="birth_date" value={dates} onChange={(e) => setDates(e.value)} selectionMode="range" locale='pt-br' readOnlyInput hideOnRangeSelection />
                <small id="periodo">
                    <Typography.Blockquote>Selecione a data em que o problema aconteceu.</Typography.Blockquote>
                </small>
            </div>
            <div className='flex flex-col w-[30rem]'>
                <label htmlFor="problema" className='pl-2'>Explique o seu problema</label>
                <InputTextarea id="problema" value={mensagem} onChange={(e) => setMensagem(e.target.value)} rows={5} cols={30} />
                <small id="problema">
                    <Typography.Blockquote>Aqui você pode explicar o problema que você está enfrentando. Para melhor solução do seu problema, anexe vídeos ou fotos para podermos identificar o erro de forma mais rápido e precisa.</Typography.Blockquote>
                </small>
            </div>
            <div className="w-[30rem]">
            <FileUpload chooseLabel='Enviar arquivos' uploadLabel='Salvar arquivos' cancelLabel='Cancelar arquivos' multiple accept="image/*" emptyTemplate={<p className="m-0">Aqui irá aparecer os documentos que você enviar.</p>} />
        </div>
        </div>
    );
}