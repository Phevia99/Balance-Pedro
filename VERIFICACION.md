# Verificación: cifras esperadas

Con el dólar = 1.038,61 y fecha de hoy = 27 de noviembre de 2026 (44 meses con sueldo pagado), el sitio debe mostrar
(montos actualizados el 28 de diciembre de 2026; las pruebas de `lib/calc.test.ts` usan estas cifras):

| Concepto | Valor esperado |
|---|---|
| Etoro en pesos | $8.776.255 |
| Patrimonio total | $89.870.002 |
| Líquido | $63.620.002 |
| Acciones IBH | $26.250.000 (7 bonos Quarter de $3.750.000, el último Q4 2026) |
| Ahorro mensual | $2.042.500 |
| Proyección a 12 meses | $114.380.003 |
| Deudas TC | −$1.170.871 (Visa $519.381 + Mastercard $651.490) |
| Deuda de Kaiken | $0 |
| Neto Kaiken − TC | −$1.170.871 |
| Banchile aportado | $41.435.832 (ETF $12.714.334 + fondos mutuos $28.721.498) |
| Banchile hoy / ganancia / rentabilidad | $52.500.000 / +$11.064.168 / +26,7% |
| Etoro rentabilidad | +US$622 (+7,9%) |
| Banco | $2.095.502 (cuentas $1.184.698 + $910.804) |
| Deudas de personas | $1.419.116 (Sergio $1.123.790 + mamá $144.952 + papá $150.374) |
| Galan (ASX: GLN) | $0 |

Si el dólar o la fecha cambian, cambian Etoro, patrimonio, líquido, ahorro y proyección; el resto no.

Pruebas mínimas:
1. Formato chileno de números y signo menos.
2. Con el dólar de respaldo (simula que la API falla), el sitio sigue mostrando todo y avisa la fecha de ese dólar.
3. Cambiar 6 → 7 en `bonos_pagados` o un monto de `partidas.json` y reiniciar actualiza todo.
4. Se ve bien a 380 px de ancho, sin scroll horizontal.
5. Pruebas de `SEGURIDAD.md` punto 4 sin credenciales.
