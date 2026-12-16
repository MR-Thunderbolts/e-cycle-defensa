# CLAUDE.md · e-cycle-defensa

Pantallas de la defensa de e-cycle (15-16 dic 2026). Sitio estático sin build. Producción: rama `claude/project-thread-u5uhew` → e-cycle-defensa.vercel.app. Lee README.md primero.

## Mapa
- `index.html` entrada · `defensa.js` orquestación (momentos, gota, QR, modo lite) · `lp.js` motor Liquid Pixel · `contenido.js` textos por momento · `datos.js` gráficas · `applogo.js` logo animado · `img/` capturas de la app · `flip-prueba.html` prueba de compatibilidad.
- Vistas: `?p=deck` proyector, `?p=fv` Flip vertical (QR a la app), `?p=fh` Flip horizontal, `?p=sala&local` ensayo; calidad `?q=alto|medio|bajo|quieto` (o `?lite`), `?diag` diagnóstico.

## Reglas
- Chrome 69 (Samsung Flip 2, Tizen 5.0): sin `?.`, `??`, clamp, inset, aspect-ratio, dvh ni gap en flex; nada de módulos ES ni sintaxis posterior a ES2018; polyfills colgados de window.
- Respeta la bajada automática de calidad por cuadros/s y prueba cada cambio en deck, fv, fh y en `?q=bajo`.
- Sincronización por REST a Supabase (`rpc/defensa_fijar`). La clave de presentador nunca va al repo.
- Lenguaje visual: el LP está siempre en loop y se reorganiza para armar cifras y gráficas dentro de una sección; la gota solo separa secciones. Sin rectángulos visibles sobre el canvas; si falta legibilidad, tarjeta semitransparente con desenfoque.
- Honestidad: B2B (Gestión, Conductor) es proyección; retiro a domicilio es propuesta; backend de prueba; cifras con fuente de la Memoria.
- Cambios por PR; no empujar a la rama de producción sin ok de Amaro. La app vive en otro repo (E-Cycle).
