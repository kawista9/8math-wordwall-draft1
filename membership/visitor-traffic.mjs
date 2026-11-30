export const TRAFFIC_DAYS = 14;

const centralDay = new Intl.DateTimeFormat('en-CA', {
 timeZone: 'America/Chicago', year: 'numeric', month: '2-digit', day: '2-digit'
});
const table = `CREATE TABLE IF NOT EXISTS visitor_traffic (
 day TEXT NOT NULL, state TEXT NOT NULL, city TEXT NOT NULL, views INTEGER NOT NULL,
 PRIMARY KEY (day, state, city)
 ) WITHOUT ROWID`;

async function withTrafficTable(db, operation) {
 try {
  return await operation();
 } catch (error) {
  if (!String(error.message).includes('no such table: visitor_traffic')) throw error;
  await db.prepare(table).run();
  return operation();
 }
}

export function countPageView(request, env, ctx, now = new Date()) {
 if (!ctx || !env.DB || request.headers.get('sec-fetch-dest') !== 'document' ||
     request.headers.get('sec-purpose')?.includes('prefetch')) return;
 const {country, regionCode, city} = request.cf ?? {};
 if (country !== 'US' || !/^[A-Z]{2}$/.test(regionCode ?? '')) return;
 const day = centralDay.format(now);
 ctx.waitUntil(withTrafficTable(env.DB, () => env.DB.prepare(`
  INSERT INTO visitor_traffic (day, state, city, views) VALUES (?, ?, ?, 1)
  ON CONFLICT (day, state, city) DO UPDATE SET views = views + 1
 `).bind(day, regionCode, typeof city === 'string' ? city.trim().slice(0, 100) : '').run())
  .catch(error => console.error('Could not record visitor page view', error.name)));
}

export async function visitorTraffic(db, now = new Date()) {
 const end = centralDay.format(now);
 const lastDay = Date.parse(end + 'T00:00:00Z');
 const days = Array.from({length: TRAFFIC_DAYS}, (_, i) =>
  new Date(lastDay - i * 86400000).toISOString().slice(0, 10));
 const {results} = await withTrafficTable(db, () => db.prepare(`
  SELECT day, state, city, views FROM visitor_traffic
  WHERE day BETWEEN ? AND ? ORDER BY day DESC, state, city
 `).bind(days.at(-1), end).all());
 return {days, rows: results};
}
