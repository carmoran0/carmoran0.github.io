#!/usr/bin/env node
/**
 * update-scrobbles.js
 * Guarda en data/scrobbles.json cuántas canciones se escucharon cada día (hora de Madrid)
 * durante las últimas 53 semanas hasta ayer, para el mapa de escuchas de la portada.
 * Hoy no entra: la Action corre poco después de medianoche y el día saldría casi a cero.
 *
 * Fuente: ListenBrainz (la lectura es pública, sin token). Se piden las escuchas en páginas
 * de 1000, de la más nueva a la más vieja, y se cuentan por día aquí.
 * Solo se piden los días que faltan y los últimos REFRESH: así un día que se guardó a medias
 * (una noche sin Action, una importación aún en marcha) se corrige solo.
 * Los días anteriores a la primera escucha que devuelve ListenBrainz conservan el valor
 * guardado (los de la época de Last.fm, o los que la importación aún no ha traído).
 *
 * Sin dependencias (Node >= 18 por fetch nativo).
 */

const fs = require('fs');
const path = require('path');

const USER = 'carmoran';
const API = `https://api.listenbrainz.org/1/user/${USER}/listens`;
const FILE = path.join('data', 'scrobbles.json');
const DAYS = 53 * 7;
const REFRESH = 30;
const TZ = 'Europe/Madrid';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Minutos que Madrid va por delante de UTC en el instante t
const offset = (t) => {
    const name = new Intl.DateTimeFormat('en-US', { timeZone: TZ, timeZoneName: 'longOffset' })
        .formatToParts(t).find((p) => p.type === 'timeZoneName').value;
    const m = name.match(/([+-])(\d\d):(\d\d)/);
    return m ? (m[1] === '-' ? -1 : 1) * (+m[2] * 60 + +m[3]) : 0;
};
// Medianoche en Madrid de un día YYYY-MM-DD, en segundos UNIX
const midnight = (ymd) => {
    const utc = Date.parse(ymd + 'T00:00:00Z');
    return Math.floor((utc - offset(utc) * 60000) / 1000);
};
const ymd = (t) => new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(t);
const addDays = (day, n) => new Date(Date.parse(day + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10);

// Escuchas por día de Madrid a partir de sus listened_at (segundos UNIX)
const tally = (timestamps) => {
    const out = {};
    for (const t of timestamps) {
        const day = ymd(t * 1000);
        out[day] = (out[day] || 0) + 1;
    }
    return out;
};

async function get(url) {
    for (let i = 0; i < 4; i++) {
        try {
            const r = await fetch(url);
            if (r.status === 429) {
                await sleep((+r.headers.get('x-ratelimit-reset-in') || 10) * 1000 + 500);
                continue;
            }
            if (r.ok) return await r.json();
        } catch (e) {}
        await sleep(1500 * (i + 1));
    }
    throw new Error('ListenBrainz no responde: ' + url);
}

// listened_at de las escuchas en [from, to), de la más nueva a la más vieja
async function listened(from, to) {
    const out = [];
    let max = to;
    for (;;) {
        const ls = (await get(`${API}?count=1000&max_ts=${max}`))?.payload?.listens || [];
        for (const l of ls) if (l.listened_at >= from) out.push(l.listened_at);
        const oldest = ls.at(-1)?.listened_at;
        // max_ts es exclusivo: si la página no avanza (1000 escuchas en el mismo segundo) se para
        if (ls.length < 1000 || oldest < from || oldest >= max) break;
        max = oldest;
        await sleep(300);
    }
    return out;
}

async function main() {
    let old = {};
    try { old = JSON.parse(fs.readFileSync(FILE, 'utf8')).days || {}; } catch (e) {}

    const today = ymd(Date.now());
    const window = Array.from({ length: DAYS }, (_, i) => addDays(today, i - DAYS));
    const first = window.find((d, i) => i >= DAYS - REFRESH || old[d] === undefined);

    const counts = tally(await listened(midnight(first), midnight(today)));
    const since = Object.keys(counts).sort()[0];
    // Ni una escucha en todo el tramo: importación vacía o API rota. Mejor no tocar el fichero.
    if (!since) throw new Error(`ListenBrainz no devuelve escuchas desde ${first}`);

    const days = {};
    for (const d of window) {
        if (d >= first && (d >= since || old[d] === undefined)) days[d] = counts[d] || 0;
        else if (old[d] !== undefined) days[d] = old[d];
    }

    fs.mkdirSync(path.dirname(FILE), { recursive: true });
    fs.writeFileSync(FILE, JSON.stringify({ updated: new Date().toISOString(), tz: TZ, days }) + '\n');
    console.log(`${FILE}: ${Object.keys(days).length} días, pedidos desde ${first}, ListenBrainz tiene datos desde ${since}`);
}

if (require.main === module) main().catch((e) => { console.error(e.message); process.exitCode = 1; });
else module.exports = { midnight, tally };
