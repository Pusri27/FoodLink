import { createClient } from '@supabase/supabase-js';

const supabaseUrl = "https://qhqlwdjfymjhxupzdbpr.supabase.co";
const supabaseKey = "sb_publishable_lXtomubCbIjulEnQ5N-y0w_JUEg2hcP";
const supabase = createClient(supabaseUrl, supabaseKey);

async function check() {
  console.log("Checking Supabase tables...");
  
  const tables = ['profiles', 'donor_listings', 'requests', 'deliveries', 'orders'];
  for (const t of tables) {
    const { data, error } = await supabase.from(t).select('*');
    if (error) {
      console.log(`Table ${t}: Error - ${error.message}`);
    } else {
      console.log(`Table ${t}: ${data.length} rows`);
      if (data.length > 0) {
        console.log(`  Sample row:`, JSON.stringify(data[0]).substring(0, 200));
      }
    }
  }
}

check();
