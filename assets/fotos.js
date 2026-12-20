// Fotos: una grande con su frase y una fila de miniaturas, desde /fotos/fotos.json.
(() => {
    'use strict';

    const $ = (id) => document.getElementById(id);
    const h = (tag, props, ...kids) => {
        const el = Object.assign(document.createElement(tag), props);
        el.append(...kids);
        return el;
    };
    // El nombre viene del JSON: solo se usa dentro de /fotos/, nunca como URL entera
    const safe = (name, dir) => {
        try {
            const u = new URL(dir + name, location.origin);
            return u.origin === location.origin && u.pathname.startsWith(dir) ? u.pathname : '';
        } catch (e) { return ''; }
    };
    const mes = new Intl.DateTimeFormat('es-ES', { month: 'long', year: 'numeric', timeZone: 'UTC' });

    (async () => {
        const sec = $('fotos');
        let fotos;
        try {
            fotos = await (await fetch('/fotos/fotos.json')).json();
        } catch (e) { return; }
        fotos = Array.isArray(fotos) ? fotos.filter((f) => safe(f?.archivo, '/fotos/')) : [];
        if (!fotos.length) return;

        // En móvil las columnas se apilan y esta sección queda bajo el pliegue: ahí no hace falta bajarla ya
        const apilado = matchMedia('(max-width:56.25em)').matches;
        const img = h('img', { decoding: 'async', loading: apilado ? 'lazy' : 'eager' });
        const frase = h('p', { className: 'foto-frase' });
        const meta = h('p', { className: 'foto-meta' });
        const cuenta = h('span', { className: 'foto-cuenta' });
        const botones = fotos.map((f, i) => {
            const b = h('button', { type: 'button', ariaLabel: f.frase || f.alt },
                h('img', { src: safe(f.archivo, '/fotos/') .replace('/fotos/', '/fotos/mini/'), alt: '', width: 40, height: 40, loading: 'lazy', decoding: 'async' }));
            b.onclick = () => show(i);
            // Precarga de la grande antes del clic
            const pre = () => { new Image().src = safe(f.archivo, '/fotos/'); };
            b.onpointerenter = b.onfocus = pre;
            return b;
        });

        const fig = h('figure', {}, img);
        const show = (i) => {
            const f = fotos[i];
            img.src = safe(f.archivo, '/fotos/');
            fig.style.setProperty('--foto', `url("${img.src}")`); // misma URL que la nítida: no baja nada más
            img.alt = f.alt || '';
            frase.textContent = f.frase || '';
            frase.hidden = !f.frase;
            const d = /^(\d{4})-(\d{2})$/.exec(f.fecha || '');
            meta.textContent = [f.lugar, d && mes.format(Date.UTC(+d[1], +d[2] - 1))].filter(Boolean).join(' · ');
            meta.hidden = !meta.textContent;
            cuenta.textContent = `${i + 1} / ${fotos.length}`;
            botones.forEach((b, j) => b.setAttribute('aria-pressed', j === i));
        };

        sec.querySelector('.sh').append(cuenta);
        sec.append(h('div', { className: 'ph' },
            fig, frase, meta, h('div', { className: 'thumbs' }, ...botones)));
        show(0);
        sec.hidden = false;
    })();
})();
