
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: 'c:/Users/patrimonium/Documents/APP Jackie Clean/jackie-dashboard/.env.local' });

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

async function checkLeads() {
  const { data, error } = await supabase
    .from('CRM_Jackie')
    .select('*')
    .limit(5);
    
  if (error) {
    console.error('Error:', error);
    return;
  }
  
  console.log(JSON.stringify(data, null, 2));
}

checkLeads();
