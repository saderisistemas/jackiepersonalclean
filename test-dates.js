const fs = require('fs');
const lines = fs.readFileSync('.env', 'utf-8');
const urlMatch = lines.match(/VITE_SUPABASE_URL=(.*)/);
const keyMatch = lines.match(/VITE_SUPABASE_ANON_KEY=(.*)/);
if(urlMatch && keyMatch) {
  const url = urlMatch[1].trim();
  const key = keyMatch[1].trim();
  fetch(`${url}/rest/v1/CRM_Jackie?select=Data%20agendada&limit=50`, {
    headers: { 'apikey': key, 'Authorization': `Bearer ${key}` }
  }).then(r => r.json()).then(console.log);
}
