"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import "./globals.css";

function useNarrador(activado) {
  const speak = (texto) => {
    if (!activado) return;
    if (typeof window === "undefined") return;
    const u = new SpeechSynthesisUtterance(texto);
    u.lang = "es-MX";
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
  };
  return speak;
}

function TarjetaCiclo({ titulo, color, tipo }) {
  const [contador, setContador] = useState(0);
  const [log, setLog] = useState([]);
  const [ejecutando, setEjecutando] = useState(false);
  const [terminado, setTerminado] = useState(false);
  const [limite, setLimite] = useState(5);
  const [pasoMs, setPasoMs] = useState(900);
  const [voz, setVoz] = useState(false);
  const speak = useNarrador(voz);
  const timerRef = useRef(null);

  const colorBtn =
    color === "blue" ? "bg-blue-600 hover:bg-blue-700" :
    color === "orange" ? "bg-orange-600 hover:bg-orange-700" :
    "bg-green-600 hover:bg-green-700";

  const barraColor =
    color === "blue" ? "bg-blue-500" :
    color === "orange" ? "bg-orange-500" :
    "bg-green-500";

  const reset = () => {
    setContador(0);
    setLog([]);
    setEjecutando(false);
    setTerminado(false);
    if (timerRef.current) clearInterval(timerRef.current);
  };

  useEffect(() => () => timerRef.current && clearInterval(timerRef.current), []);

  const narrarYLog = (linea) => {
    setLog((prev) => [...prev, linea]);
    speak(linea);
  };

  const ejecutar = () => {
    reset();
    setEjecutando(true);

    if (tipo === "while") {
      narrarYLog(`Inicio: contador = ${0}. Evaluamos condición (contador < ${limite}).`);
      let i = 0;
      timerRef.current = setInterval(() => {
        if (i < limite) {
          narrarYLog(`✅ Verdadero → iteración #${i + 1}. Ejecuta cuerpo, contador pasa a ${i + 1}.`);
          setContador(i + 1);
          i++;
        } else {
          narrarYLog(`⛔ Falso → salimos del ciclo. Total de iteraciones: ${i}.`);
          clearInterval(timerRef.current);
          setEjecutando(false);
          setTerminado(true);
        }
      }, pasoMs);
    }

    if (tipo === "do") {
      narrarYLog(`El bloque se ejecuta al menos una vez.`);
      let i = 0;
      timerRef.current = setInterval(() => {
        narrarYLog(`🏃 Ejecución → contador de ${i} a ${i + 1}.`);
        setContador(i + 1);
        i++;
        if (i < limite) {
          narrarYLog(`¿contador < ${limite}? ✅ Sí → repetimos.`);
        } else {
          narrarYLog(`¿contador < ${limite}? ⛔ No → fin del ciclo con ${i} iteraciones.`);
          clearInterval(timerRef.current);
          setEjecutando(false);
          setTerminado(true);
        }
      }, pasoMs);
    }

    if (tipo === "for") {
      narrarYLog(`Inicialización: i = 0. Condición: i < ${limite}. Incremento: i++.`);
      let i = 0;
      timerRef.current = setInterval(() => {
        if (i < limite) {
          narrarYLog(`🧭 i=${i} < ${limite} → entra. Ejecuta cuerpo, luego i++ → i=${i + 1}.`);
          setContador(i + 1);
          i++;
        } else {
          narrarYLog(`⛔ i=${i} ya no es < ${limite} → termina.`);
          clearInterval(timerRef.current);
          setEjecutando(false);
          setTerminado(true);
        }
      }, pasoMs);
    }
  };

  const progreso = useMemo(() => {
    const p = Math.min(100, Math.round((contador / Math.max(1, limite)) * 100));
    return isNaN(p) ? 0 : p;
  }, [contador, limite]);

  return (
    <div className="rounded-2xl shadow p-5 bg-white border w-full max-w-md">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-xl font-bold">{titulo}</h3>
        <label className="text-sm flex items-center gap-2">
          <input type="checkbox" checked={voz} onChange={(e) => setVoz(e.target.checked)} />
          Voz
        </label>
      </div>

      <div className="text-sm mb-3 text-slate-600">
        Límite:{" "}
        <input
          type="number"
          className="w-20 border rounded px-2 py-1"
          min={1}
          max={20}
          value={limite}
          onChange={(e) => setLimite(Number(e.target.value || 1))}
        />{" "}
        | Velocidad:{" "}
        <select
          className="border rounded px-2 py-1"
          value={pasoMs}
          onChange={(e) => setPasoMs(Number(e.target.value))}
        >
          <option value={600}>Rápida</option>
          <option value={900}>Media</option>
          <option value={1400}>Lenta</option>
        </select>
      </div>

      <div className="h-3 w-full bg-slate-200 rounded-full overflow-hidden mb-3">
        <motion.div
          className={`h-3 ${barraColor}`}
          initial={{ width: 0 }}
          animate={{ width: `${progreso}%` }}
          transition={{ type: "spring", stiffness: 80, damping: 20 }}
        />
      </div>

      <div className="text-5xl font-extrabold text-center mb-3">{contador}</div>

      <div className="flex gap-2 mb-3">
        <button
          onClick={ejecutar}
          disabled={ejecutando}
          className={`${colorBtn} text-white px-3 py-2 rounded-lg disabled:opacity-60`}
        >
          Ejecutar
        </button>
        <button
          onClick={reset}
          className="bg-slate-600 hover:bg-slate-700 text-white px-3 py-2 rounded-lg"
        >
          Reiniciar
        </button>
      </div>

      <div className="h-36 overflow-auto rounded-lg border p-2 text-sm bg-slate-50">
        {log.map((l, idx) => (
          <div key={idx} className="mb-1">
            <span className="text-slate-400 mr-1">#{idx + 1}</span>
            {l}
          </div>
        ))}
        {terminado && <div className="mt-2 text-emerald-700 font-semibold">✔ Ciclo finalizado.</div>}
      </div>
    </div>
  );
}

export default function Page() {
  return (
    <main className="min-h-screen p-6">
      <div className="max-w-6xl mx-auto mb-6 flex items-center gap-4">
        <img src="/logo_tec_lerdo.png" alt="TEC Lerdo" className="w-16 h-16" />
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold">Simulador de Ciclos: while, do...while y for</h1>
          <h1 className="text-2xl md:text-3xl font-extrabold">Fundamentos de Programacion</h1>
          <p className="text-slate-600"> Juan Aragón • Tec Lerdo</p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto grid gap-6 md:grid-cols-3">
        <TarjetaCiclo titulo="while" color="blue" tipo="while" />
        <TarjetaCiclo titulo="do...while" color="orange" tipo="do" />
        <TarjetaCiclo titulo="for" color="green" tipo="for" />
      </div>

      <div className="max-w-6xl mx-auto mt-8 text-sm text-slate-600">
        Consejo: cambia el <span className="font-mono bg-slate-200 px-1 rounded">límite</span> y la{" "}
        <span className="font-mono bg-slate-200 px-1 rounded">velocidad</span> para observar el flujo.
      </div>
    </main>
  );
}
