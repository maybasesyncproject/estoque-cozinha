
const SUPABASE_URL = "https://twdbowqvicmedycgxidd.supabase.co";
const SUPABASE_KEY = "sb_publishable_KiXUvjHIRRcGW1dXQI-RDg_atFTzrdM";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

export default supabaseClient;
