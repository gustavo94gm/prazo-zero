import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://dpivdjvetdtcnemgofod.supabase.co';
const supabaseKey = process.env.SUPABASE_SERVICE_KEY;

if (!supabaseKey) {
  console.error('SUPABASE_SERVICE_KEY não está definida');
  throw new Error('SUPABASE_SERVICE_KEY não está definida');
}

const supabase = createClient(supabaseUrl, supabaseKey);

export async function GET(_req: Request) {
  try {
    const { data, error } = await supabase
      .from('miniMercadoEAcougueOliveira')
      .select('*');

    if (error) {
      return new Response(JSON.stringify({ error: error.message }), { status: 500 });
    }

    return new Response(JSON.stringify(data), { status: 200 });
  } catch (error) {
    return new Response(JSON.stringify({ error: (error as Error).message }), { status: 500 });
  }
}