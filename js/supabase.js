// Mantenha aqui a URL e a chave Publishable do seu projeto Supabase.
// Se já tinha esses dados no arquivo antigo, copie-os para as duas constantes abaixo.
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
const SUPABASE_URL = 'https://twdbowqvicmedycgxidd.supabase.co';
const SUPABASE_KEY = 'sb_publishable_KiXUvjHIRRcGW1dXQI-RDg_atFTzrdM';
export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
