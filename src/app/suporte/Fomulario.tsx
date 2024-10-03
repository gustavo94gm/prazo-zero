import * as Typography from '@/app/components/Typography';
import { useState } from "react";
import { InputText } from "primereact/inputtext";
import { FloatLabel } from "primereact/floatlabel";
import { Calendar } from 'primereact/calendar';
import { Nullable } from "primereact/ts-helpers";
import { addLocale } from 'primereact/api';

export default function Formulario(): React.JSX.Element {
    const [nomeDeUsuario, setnomeDeUsuario] = useState<string>('');
    const [dates, setDates] = useState<Nullable<(Date | null)[]>>(null);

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

    return (
        <div className="w-screen flex items-center justify-center flex-col gap-10">
            <FloatLabel>
                <InputText className='w-[30rem]' id="username" value={nomeDeUsuario} onChange={(e) => setnomeDeUsuario(e.target.value)} tooltipOptions={{ position: 'right', mouseTrack: true, mouseTrackTop: 15 }} tooltip="Naturalmente, o Nome de Usuário é colocado automaticamente com base em seu Login, esse nome pode ser editável" />
                <label htmlFor="username">Nome de Usuário</label>
            </FloatLabel>
            <FloatLabel>
                <Calendar showIcon dateFormat='dd/mm/yy' inputId="birth_date" value={dates} onChange={(e) => setDates(e.value)} selectionMode="range" locale='pt-br' readOnlyInput hideOnRangeSelection className='w-auto' />
                <label htmlFor="birth_date">Período em que o problema aconteceu</label>
            </FloatLabel>
        </div>
    );
}