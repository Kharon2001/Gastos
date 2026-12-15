# SMS automáticos: instrucciones

Cuando te llega el SMS de ProCredit, un atajo del iPhone lo manda a un "buzón" en Supabase. Al abrir la app, los gastos nuevos aparecen solos y el buzón se vacía.

```
SMS de ProCredit → Atajo (automático) → Supabase (buzón) → la app al abrirse
```

Se configura **una sola vez**. Necesitas inventar una **clave secreta** (por ejemplo `gatos-azules-2026`, sin espacios). La vas a escribir en 3 lugares: Supabase, el atajo y la app.

---

## Parte 1 · Supabase (en la Mac, unos 10 minutos)

1. Entra a **https://supabase.com** → **Start your project** → inicia sesión con **GitHub**.
2. **New project**:
   - Name: `gastos`
   - Database password: toca *Generate* (no la vas a necesitar, pero guárdala).
   - Region: **Central EU (Frankfurt)**.
   - Toca **Create new project** y espera 1–2 minutos.
3. Menú de la izquierda → **SQL Editor** → **New query**.
4. Abre el archivo `supabase.sql` de esta carpeta, copia todo y pégalo en el editor.
5. En el editor (no en el archivo), cambia `CAMBIA-ESTA-CLAVE` por tu clave secreta. Déjala entre comillas simples: `'gatos-azules-2026'`.
6. Toca **Run**. Debe salir *Success. No rows returned*.
7. Busca tus 2 datos de conexión: botón **Connect** arriba, o **Project Settings → API Keys / Data API**:
   - **Project URL**: algo como `https://abcdxyz.supabase.co`
   - **Publishable key** (empieza con `sb_publishable_…`). Si solo ves claves "legacy", usa la **anon public**.

> ⚠️ No uses nunca la **secret key** ni la **service_role**. Esas son para administradores.

Pásate esos 2 datos al iPhone (por ejemplo con Notas o AirDrop).

---

## Parte 2 · Atajo en el iPhone (5 minutos)

1. Abre la app **Atajos** → pestaña **Automatización** → **+** (o *Nueva automatización*).
2. Elige **Mensaje**.
3. En **El mensaje contiene** escribe: `ProCredit informa`
4. Marca **Ejecutar inmediatamente** (no "Ejecutar tras confirmación"). Desactiva *Notificar al ejecutar* si no quieres el aviso. Toca **Siguiente**.
5. Elige **Nuevo atajo en blanco**.
6. Busca y agrega la acción **Obtener contenido de URL**.
7. En **URL** escribe tu Project URL seguida de `/rest/v1/rpc/agregar_sms`:
   `https://abcdxyz.supabase.co/rest/v1/rpc/agregar_sms`
8. Toca la flechita **›** de la acción para ver las opciones:
   - **Método:** `POST`
   - **Encabezados**, agrega 2:
     - `apikey` → tu publishable key (`sb_publishable_…`)
     - `Content-Type` → `application/json`
   - **Cuerpo de la solicitud:** `JSON`, agrega 2 campos de tipo **Texto**:
     - `clave` → tu clave secreta
     - `texto` → toca el valor, elige la variable **Entrada del atajo**, tócala otra vez y elige **Contenido**. Si no aparece "Contenido", deja **Entrada del atajo**.
9. Toca **OK / Listo**.

**Prueba:** mándate a ti mismo por iMessage un mensaje con un SMS de ejemplo, por ejemplo:
`ProCredit informa que realizo una compra en POS en ALDI Nord-Mettingen por 1.00 USD el 2026-11-07 a las 10:00:00. Si no reconoce llame al 1800100400`
Ahora en Supabase → **Table Editor → sms_inbox** debería aparecer una fila. Si la ves, el atajo funciona. Después borra ese gasto de prueba en la app.

---

## Parte 3 · La app (1 minuto)

1. Abre la app desde el ícono → **Movimientos** → baja hasta **SMS automáticos** → **Configurar conexión**.
2. Escribe **URL del proyecto**, **Clave pública** y **Tu clave secreta**.
3. Toca **Guardar y probar**. Debe decir **Activado ✓**.

Listo. Cada vez que abras la app (o vuelvas a ella), trae los gastos nuevos del banco y te avisa, por ejemplo: "2 gastos nuevos del banco".

---

## Parte 4 · Depósitos de papá por correo (5 minutos)

ProCredit no manda SMS cuando te depositan, pero sí un correo **"BANCO PROCREDIT - Transferencia recibida"**. Un segundo atajo lo manda al mismo buzón y la app te pregunta "¿es de papá?".

**Antes:** el correo tiene que llegar a la app **Mail** del iPhone (los atajos no leen la app de Gmail). Si no la usas: **Ajustes → Apps → Mail → Cuentas → Añadir cuenta → Google** con nlhannemanz@gmail.com, solo con **Mail** activado.

1. **Atajos** → **Automatización** → **+** → elige **Correo**.
2. **Remitente:** `servicioalcliente@procreditecuador.com`
3. **Asunto contiene:** `Transferencia recibida`
4. Marca **Ejecutar inmediatamente** → **Siguiente** → **Nuevo atajo en blanco**.
5. Agrega **Obtener contenido de URL**, igual que en la Parte 2 (misma URL `…/rest/v1/rpc/agregar_sms`, método POST, los mismos 2 encabezados, cuerpo JSON con `clave` y `texto`).
6. En `texto` elige **Entrada del atajo**, tócala otra vez y elige **Cuerpo** (si no aparece, **Contenido**).

**Prueba:** reenvíate el correo de la última transferencia (o espera la próxima). Al abrir la app debe salir en la tarjeta de papá: **"Depósito de SVEN · +41,00 · ¿es de papá?"** con **Sí / No**.

Si no quieres configurarlo, en la tarjeta de papá está **Registrar pago** para ponerlo a mano.

---

## Parte 5 · Guardar todo en la nube (2 minutos)

Así tus gastos no viven solo en el teléfono: si lo cambias o borras la app, vuelven todos.

1. En la Mac: **Supabase → SQL Editor → New query**.
2. Abre el archivo `supabase-nube.sql`, copia todo, pégalo y toca **Run**. Debe salir *Success*. **No hay que cambiar nada**: usa la misma clave secreta de antes.
3. Abre la app y ve a **Movimientos → Nube y SMS automáticos**. En pocos segundos debe decir **☁️ Nube: al día ✓**. Si dice *Falta activar la nube*, el paso 2 no se ejecutó.

Desde ahí, cada cambio que hagas se sube solo. Si no tienes internet, se sube cuando vuelva.

**En un teléfono nuevo:** instala la app desde Safari, ve a **Movimientos → Configurar conexión**, pon los mismos 3 datos (URL, clave pública, clave secreta) y toca **Guardar y probar**. Vuelven todos tus gastos y la cuenta con papá.

> Supabase además guarda la **versión anterior** (columna `anterior` de la tabla `datos`), por si un cambio sale mal.

---

## Cómo funciona por dentro

- Las compras **declinadas** no se guardan; la app te avisa.
- Si además pegas el mismo SMS a mano, **no se duplica**.
- La categoría se elige igual que siempre: ALDI/EDEKA/Lidl/Rewe/Netto → Súper; Rossmann/dm/TEDi → Droguería; el resto → Extra. Si se equivoca, la cambias en Movimientos.
- Los depósitos se reconocen por el número de transferencia: el mismo correo nunca se cuenta dos veces.
- Sin la clave secreta nadie puede leer ni escribir en tu buzón. La clave **no** está en el código de GitHub: vive en tu teléfono y en tu atajo.

## Si algo falla

| Problema | Solución |
|---|---|
| La app dice "La clave secreta no coincide" | La clave de la app no es igual a la del SQL. Revisa mayúsculas y espacios. |
| No aparece nada en `sms_inbox` | Revisa el atajo: URL, método POST, `apikey` y que la automatización esté en "Ejecutar inmediatamente". |
| "No se pudo conectar" | Revisa la URL del proyecto en la app (sin `/rest/v1/...` al final). |
| Supabase dice que el proyecto está en pausa | En el plan gratis se pausa tras 7 días sin uso. Entra a supabase.com y toca **Restore**. |
| Cambiar la clave secreta | Vuelve a ejecutar `supabase.sql` con la clave nueva y cámbiala en el atajo y en la app. |
