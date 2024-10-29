import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://dpivdjvetdtcnemgofod.supabase.co/rest/v1/miniMercadoEAcougueOliveira?select=*';
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseKey) {
    console.error('SUPABASE_API_KEY is not defined');
    throw new Error('SUPABASE_API_KEY is not defined');
}

const supabase = createClient(supabaseUrl, supabaseKey);

export async function getProdutos(signal: AbortSignal) {
    const { data: miniMercadoEAcougueOliveira, error } = await supabase
        .from('miniMercadoEAcougueOliveira')
        .select('*');

    if (error) {
        throw new Error(`Error fetching miniMercadoEAcougueOliveira: ${error.message}`);
    }

    console.log('Response from getProdutos:', miniMercadoEAcougueOliveira);
    return miniMercadoEAcougueOliveira;
}