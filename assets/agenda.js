// Agenda: carteles de convoca.la (Gancio), con la lógica pura exportada para node --test.
(() => {
    'use strict';

    const BASE = 'https://zgz.convoca.la/';
    // Solo Intl con zona: sin cuentas de offset a mano, así el cambio de hora lo resuelve el navegador
    const fmt = new Intl.DateTimeFormat('es-ES', {
        timeZone: 'Europe/Madrid', year: 'numeric', month: 'numeric', day: 'numeric',
        weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
    });
    const partes = (ms) => Object.fromEntries(fmt.formatToParts(ms).map((p) => [p.type, p.value]));
    const semanaDe = (p) => p.weekday.replace('.', '').toUpperCase();
    const fecha = (p) => `${p.year}-${p.month}-${p.day}`;

    const agenda = (events, now) => {
        const items = events
            .filter((e) => (e.end_datetime ?? e.start_datetime) * 1000 >= now)
            .sort((a, b) => a.start_datetime - b.start_datetime)
            .map((e) => {
                const ini = partes(e.start_datetime * 1000);
                const end = (e.end_datetime ?? e.start_datetime) * 1000;
                const enCurso = !!e.multidate && e.start_datetime * 1000 <= now && now < end;
                const semana = semanaDe(ini);
                return {
                    titulo: e.title,
                    sitio: e.place?.name ?? '',
                    url: `${BASE}event/${encodeURIComponent(e.slug)}`,
                    img: e.media?.[0]?.url ? `${BASE}media/thumb/${encodeURIComponent(e.media[0].url)}` : null,
                    dia: Number(enCurso ? partes(end).day : ini.day),
                    semana,
                    arriba: enCurso ? 'HASTA' : `${semana} ${ini.hour}:${ini.minute}`,
                    enCurso,
                    hoy: !enCurso && fecha(ini) === fecha(partes(now)),
                    soloMovil: false
                };
            });
        return {
            carteles: items.slice(0, 8),
            // En móvil solo hay 4 carteles: del 5 al 8 pasan a la línea de texto
            mas: [...items.slice(4, 8).map((i) => ({ ...i, soloMovil: true })), ...items.slice(8, 12)]
        };
    };

    if (typeof module !== 'undefined') module.exports = { agenda };
    if (typeof document === 'undefined') return;

    const h = (tag, props, ...kids) => {
        const el = Object.assign(document.createElement(tag), props);
        el.append(...kids);
        return el;
    };
    // Lo que llega de la API solo va a un href o un src si es https
    const safe = (url, fallback) => {
        try { return new URL(url).protocol === 'https:' ? url : fallback; } catch (e) { return fallback; }
    };
    const ROT = [-1.5, 1, -0.5, 1.8, 0.8, -1.8, 1.2, -0.8];
    const enlace = (texto) => h('a', { href: BASE, textContent: texto, target: '_blank', rel: 'noopener' });

    const sec = document.getElementById('agenda');
    if (!sec) return;
    const aviso = (antes, despues = '') => sec.append(h('p', { className: 'agenda-aviso' }, antes, enlace('convoca.la'), despues));

    const cartel = (it, i) => {
        const a = h('a', { className: 'cartel' + (it.enCurso || it.hoy ? ' today' : ''), href: safe(it.url, BASE), target: '_blank', rel: 'noopener' });
        a.style.setProperty('--r', ROT[i] + 'deg');
        const img = it.img && safe(it.img, '');
        a.append(
            h('span', { className: 'd' }, h('span', { textContent: it.arriba }), h('b', { textContent: it.dia })),
            // alt vacío: el título ya está en el texto del enlace
            img ? h('img', { src: img, alt: '', loading: 'lazy', decoding: 'async', width: 300, height: 400 })
                : h('span', { className: 'sin', textContent: it.titulo }),
            h('p', {}, ...(img ? [it.titulo] : []), h('small', { textContent: it.sitio }))
        );
        return a;
    };

    sec.querySelector('.sh').append(h('a', { href: BASE, textContent: 'convoca.la', target: '_blank', rel: 'noopener' }));
    fetch(BASE + 'api/events')
        .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
        .then((json) => {
            const { carteles, mas } = agenda(Array.isArray(json) ? json : [], Date.now());
            if (!carteles.length) return aviso('No hay nada a la vista. Mira en ');
            sec.append(h('div', { className: 'wall' }, ...carteles.map(cartel)));
            if (mas.length) {
                sec.append(h('p', { className: mas.every((m) => m.soloMovil) ? 'more solo-movil' : 'more' }, h('span', { className: 'label', textContent: 'Y además' }),
                    ...mas.map((m) => h('span', { className: m.soloMovil ? 'solo-movil' : '' },
                        h('b', { textContent: m.enCurso ? `HASTA ${m.dia}` : `${m.semana} ${m.dia}` }),
                        h('a', { href: safe(m.url, BASE), textContent: m.titulo, target: '_blank', rel: 'noopener' })))));
            }
        })
        .catch(() => aviso('La agenda no carga ahora. Está en '));
})();
