const url = 'https://qhqlwdjfymjhxupzdbpr.supabase.co/rest/v1/';
const apiKey = 'sb_publishable_lXtomubCbIjulEnQ5N-y0w_JUEg2hcP';

const tables = ['profiles', 'donations', 'listings', 'deliveries', 'vehicles', 'depots', 'messages', 'notifications', 'orders', 'items'];

async function testTables() {
  for (const t of tables) {
    try {
      const res = await fetch(`${url}${t}?select=*&limit=1`, {
        headers: {
          'apikey': apiKey,
          'Authorization': `Bearer ${apiKey}`
        }
      });
      if (res.status === 200) {
        const data = await res.json();
        console.log(`Table [${t}]: FOUND (200 OK). First row:`, data);
      } else if (res.status === 404) {
        // Table not found
      } else {
        const errText = await res.text();
        console.log(`Table [${t}]: Status ${res.status}. Response:`, errText);
      }
    } catch (e) {
      console.log(`Table [${t}]: Error:`, e.message);
    }
  }
  console.log("Check complete.");
}

testTables();
