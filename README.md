# e-cycle · pantallas de la defensa

Sitio estático (sin build) para la defensa del 15-16 de diciembre de 2026. Separado de la app (repo E-Cycle).

- `/` menú · `?p=deck` proyector · `?p=fv` Flip vertical (QR a la app) · `?p=fh` Flip horizontal · `?p=sala&local` ensayo de las tres juntas
- `/flip-prueba.html` prueba de compatibilidad de la Samsung Flip 2 (Chrome 69)
- Sincronización: el deck escribe el momento en Supabase (`rpc/defensa_fijar`, con clave de presentador que NO va en el repo) y las Flip lo leen cada 1 s por REST.
- Calidad: `?q=alto|medio|bajo|quieto` (sin `?q` baja sola si faltan cuadros; `?lite` = bajo). `?diag` muestra nivel y cuadros/s; tocarlo baja un nivel.
- Compatible con Chrome 63-69 (Tizen 5.0 trae Chromium 63 según Samsung): sin `?.`, `??`, clamp, inset, aspect-ratio ni gap en flex.

## Links cortos (vercel.json)
/d deck · /v Flip vertical · /h Flip horizontal · /vb y /hb en calidad baja · /t prueba Flip · /c control remoto desde el celular (abrir una vez con /c#clave=XXXXXX o tocar «Cambiar clave») · /pdf respaldo estático · /lv y /lh loops MP4 de las Flip (carpeta r/)
