import test from "node:test";
import assert from "node:assert/strict";
import { calcular } from "./calc";
import { clp, millones, pct, usd, usdConSigno, fecha } from "./format";
import partidas from "../data/partidas.json";
import parametros from "../data/parametros.json";
import aportes from "../data/aportes.json";
import componentes from "../data/componentes.json";
import historial from "../data/historial.json";

const entrada = (p = parametros[0], rate = 1038.61) => ({
  partidas,
  params: p,
  aportes,
  componentes,
  historial,
  dolar: { rate, date: "2026-11-27", fuente: "respaldo" as const },
  hoy: { y: 2026, m: 11, d: 27 },
});

test("cifras de VERIFICACION.md", () => {
  const r = calcular(entrada());
  assert.equal(r.etoro.monto, 8776255);
  assert.equal(r.patrimonio, 90973376);
  assert.equal(r.liquido, 64723376);
  assert.equal(r.acciones, 26250000);
  assert.equal(r.meses, 44);
  assert.equal(r.ahorro, 2067577);
  assert.equal(r.proyeccion12, 115784297);
  assert.equal(r.deudaTC, -54835173);
  assert.equal(r.kaiken, 52390968);
  assert.equal(r.netoTcKaiken, -2444205);
  assert.equal(r.banchile.aportado, 41435832);
  assert.equal(r.banchile.etf, 12714334);
  assert.equal(r.banchile.fm, 28721498);
  assert.equal(r.banchile.ganancia, 11064168);
  assert.equal(pct(r.banchile.pct), "+26,7%");
  assert.equal(usdConSigno(r.etoro.rentUsd), "+US$622");
  assert.equal(pct(r.etoro.rentPct), "+7,9%");
  const get = (n: string) => r.cuentas.find((c) => c.cuenta === n)!.monto_clp;
  assert.equal(get("Banco"), 4663084);
  assert.equal(get("Deuda de Kaiken"), 52390968);
  assert.equal(get("Deudas de personas"), 1228242);
  assert.equal(get("Galan (ASX: GLN)"), 0);
});

test("desgloses suman el monto de la cuenta", () => {
  const r = calcular(entrada());
  for (const c of r.cuentas) {
    assert.equal(c.componentes.reduce((s, x) => s + x.monto, 0), c.monto_clp, c.cuenta);
  }
});

test("deuda de tarjetas en dólares (deuda_usd) se convierte al dólar del día", () => {
  // Datos de ejemplo propios: los datos reales hoy llevan las partes internacionales ya en pesos.
  const conUsd = (rate: number) => ({
    ...entrada(parametros[0], rate),
    partidas: partidas.map((p) => (p.cuenta === "Deudas TC" ? { ...p, monto_clp: -30243417, detalle: "En pesos" } : p)),
    componentes: [
      ...componentes.filter((c) => c.cuenta !== "Deudas TC"),
      { cuenta: "Deudas TC", componente: "Visa", monto_clp: -10037200, deuda_usd: 211 },
      { cuenta: "Deudas TC", componente: "Mastercard", monto_clp: -20206217, deuda_usd: 230 },
    ],
  });
  const tc = calcular(conUsd(1038.61)).cuentas.find((c) => c.cuenta === "Deudas TC")!;
  const m = Object.fromEntries(tc.componentes.map((x) => [x.nombre, x.monto]));
  assert.equal(m["Visa"], -10037200);
  assert.equal(m["Visa (US$211)"], -219147); // 211 × 1.038,61
  assert.equal(m["Mastercard (US$230)"], -238880); // 230 × 1.038,61
  assert.match(tc.detalle, /más US\$441 al dólar de \$1\.038,61/);
  assert.equal(tc.componentes.reduce((s, x) => s + x.monto, 0), tc.monto_clp);
  // con otro dólar cambia solo la parte en dólares
  const tc2 = calcular(conUsd(1000)).cuentas.find((c) => c.cuenta === "Deudas TC")!;
  assert.equal(tc2.monto_clp, -30243417 - 441000);
});

test("serie estimada: 44 puntos, el último el 31 oct 2026 = patrimonio", () => {
  const r = calcular(entrada());
  const est = r.serie.filter((s) => s.tipo === "estimado");
  assert.equal(est.length, 44);
  assert.equal(est[0].fecha, "2023-03-31");
  assert.equal(est[43].fecha, "2026-10-31");
  assert.equal(est[43].v, r.patrimonio);
  assert.equal(r.serie.filter((s) => s.tipo === "real").length, 1);
});

test("orden de cubitos: positivas, ceros, negativas", () => {
  const r = calcular(entrada());
  assert.deepEqual(
    r.orden.map((c) => c.cuenta),
    ["Banchile Inversiones", "Deuda de Kaiken", "Acciones IBH", "Etoro", "Banco", "Deudas de personas", "Galan (ASX: GLN)", "Deudas TC"],
  );
});

test("cambiar un monto actualiza todo", () => {
  const p = { ...parametros[0], etoro_actual_usd: 9000 };
  assert.notEqual(calcular(entrada(p)).patrimonio, 90973376);
});

test("formato chileno", () => {
  assert.equal(clp(52500000), "$52.500.000");
  assert.equal(clp(-31332237), "−$31.332.237");
  assert.equal(millones(86313431), "$86,3 M");
  assert.equal(usd(8450), "US$8.450");
  assert.equal(fecha("2026-11-27"), "27 nov 2026");
});
