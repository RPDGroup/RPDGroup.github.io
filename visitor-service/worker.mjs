const origin = 'https://rpdgroup.github.io';
export default {
  async fetch(req, env) {
    if (new URL(req.url).pathname !== '/stats' || !['GET','POST'].includes(req.method)) return new Response(null,{status:404});
    const db = env.DB;
    const queries = [];
    const add = (sql,...args) => queries.push(args.length ? db.prepare(sql).bind(...args) : db.prepare(sql));
    if (req.method === 'POST') {
      if (req.headers.get('Origin') !== origin) return new Response(null,{status:403});
      const token = await req.text();
      if (!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(token)) return new Response(null,{status:400});
      const hash = await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token));
      const key = btoa(String.fromCharCode(...new Uint8Array(hash)));
      add('INSERT INTO browsers VALUES (?,1) ON CONFLICT(key) DO UPDATE SET visits=visits+1',key);
      const {city,country,regionCode,latitude,longitude} = req.cf || {};
      if (country && !['XX','T1'].includes(country)) {
        add('INSERT OR IGNORE INTO countries VALUES (?)',country);
        if (city && latitude && longitude && Math.abs(+longitude)<=180 && +latitude>=-67 && +latitude<=85) {
          const id = JSON.stringify([city,regionCode || '',country]);
          add('INSERT INTO cities VALUES (?,?,?,?,?,1,?) ON CONFLICT(id) DO UPDATE SET visits=visits+1,last=excluded.last',
            id,city,country,+latitude,+longitude,Date.now());
          add('INSERT OR IGNORE INTO audience VALUES (?,?)',id,key);
        }
      }
    }
    add('SELECT count(*) visitors,coalesce(sum(visits),0) visits,(SELECT count(*) FROM countries) countries FROM browsers');
    add('SELECT name,country,lat,lon,visits,last,(SELECT count(*) FROM audience WHERE city=cities.id) visitors FROM cities');
    const rows = await db.batch(queries);
    return Response.json({...rows.at(-2).results[0],cities:rows.at(-1).results},
      {headers:{'Access-Control-Allow-Origin':origin,'Cache-Control':'no-store'}});
  }
};
