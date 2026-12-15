# Mis gastos

App web (PWA) para llevar los gastos semanales de súper, droguería y extras. Los datos se guardan en el teléfono (localStorage) y, con Supabase configurado, también en la nube (ver `INSTRUCCIONES-SMS-AUTOMATICOS.md`, Parte 5).

## Archivos

| Archivo | Para qué |
|---|---|
| `index.html` | Estructura de las 3 pantallas |
| `styles.css` | Diseño |
| `app.js` | Lógica: guardar, SMS, resumen, lista, copias |
| `manifest.webmanifest` | Nombre e ícono al instalarla |
| `sw.js` | Funciona sin conexión |
| `icons/` | Íconos |

## Publicar en GitHub Pages

1. Crea una cuenta en github.com (si no tienes).
2. **New repository** → nombre `gastos` → Public → *Create repository*.
3. *uploading an existing file* → arrastra `index.html`, `styles.css`, `app.js`, `sw.js`, `manifest.webmanifest`, `README.md` y la carpeta `icons` → *Commit changes*.
4. **Settings → Pages** → Source: *Deploy from a branch* → Branch: `main` / `(root)` → *Save*.
5. En 1–2 minutos queda en `https://TU-USUARIO.github.io/gastos/`.

## Instalar en el iPhone

1. Abre esa dirección en **Safari**.
2. Botón **Compartir** → **Agregar a pantalla de inicio** → *Agregar*.
3. Ábrela una vez con internet; después funciona sin conexión.

## Actualizar la app

Sube los archivos cambiados y en `sw.js` cambia `gastos-v1` por `gastos-v2` (y así sucesivamente). El iPhone toma la versión nueva la segunda vez que abras la app.

## Importante

- Con la nube activada (`supabase-nube.sql`), cada cambio se sube solo a Supabase y en un teléfono nuevo basta con poner la conexión. Sin nube, los datos viven solo en el iPhone: usa **Movimientos → Exportar copia (JSON)** de vez en cuando.
- La app instalada en la pantalla de inicio y Safari tienen datos **separados**: usa siempre la del ícono.
- Si iOS borra los datos (puede pasar si no usas la app por semanas), restaura con **Importar copia**.
