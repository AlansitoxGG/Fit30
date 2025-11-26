import React, { useState, useEffect } from "react";

// ------------------
// Tipos
// ------------------
type MealSet = {
  breakfast: string;
  lunch: string;
  snack: string;
  dinner: string;
};

type DayPlan = {
  day: number;
  workout: string;
  meals: MealSet;
  notes: string;
};

type Plan = {
  meta: {
    name: string;
    age: number;
    sex: string;
    weight: number;
    height: number;
    activity: string;
    level: string;
    goal: string;
    cal: number;
    target: number;
  };
  days: DayPlan[];
};

// ------------------
// Componente principal
// ------------------
export function Main() {
  const [dark, setDark] = useState<boolean>(false);

  const [name, setName] = useState<string>("");
  const [age, setAge] = useState<number>(25);
  const [sex, setSex] = useState<string>("male");
  const [weight, setWeight] = useState<number>(75);
  const [height, setHeight] = useState<number>(175);
  const [activity, setActivity] = useState<string>("moderate");
  const [level, setLevel] = useState<string>("beginner");
  const [goal, setGoal] = useState<string>("lose");

  const [plan, setPlan] = useState<Plan | null>(null);
  const [dayIndex, setDayIndex] = useState<number>(1);
  const [notes, setNotes] = useState<string>("");

  // Load saved
  useEffect(() => {
    try {
      const saved = localStorage.getItem("fit30_state_v2");
      if (saved) {
        const s = JSON.parse(saved);
        setDark(s.dark ?? false);
        setName(s.name ?? "");
        setAge(s.age ?? 25);
        setSex(s.sex ?? "male");
        setWeight(s.weight ?? 75);
        setHeight(s.height ?? 175);
        setActivity(s.activity ?? "moderate");
        setLevel(s.level ?? "beginner");
        setGoal(s.goal ?? "lose");
        setPlan(s.plan ?? null);
        setDayIndex(s.dayIndex ?? 1);
        setNotes(s.notes ?? "");
      }
    } catch (e) {
      console.warn("No saved state", e);
    }
  }, []);

  // Save state
  useEffect(() => {
    const s = { dark, name, age, sex, weight, height, activity, level, goal, plan, dayIndex, notes };
    try {
      localStorage.setItem("fit30_state_v2", JSON.stringify(s));
    } catch (e) {
      console.warn("Could not save state", e);
    }
  }, [dark, name, age, sex, weight, height, activity, level, goal, plan, dayIndex, notes]);

  function calcBMR(): number {
    const w = Number(weight);
    const h = Number(height);
    const a = Number(age);
    if (!w || !h || !a) return 0;
    return sex === "male"
      ? 10 * w + 6.25 * h - 5 * a + 5
      : 10 * w + 6.25 * h - 5 * a - 161;
  }

  function activityFactor(): number {
    switch (activity) {
      case "sedentary": return 1.2;
      case "light": return 1.375;
      case "moderate": return 1.55;
      case "active": return 1.725;
      default: return 1.55;
    }
  }

  function estimateCalories(): number {
    const bmr = calcBMR();
    if (!bmr) return 0;
    return Math.round(bmr * activityFactor());
  }

  const workouts = {
    beginner: [
      "Caminata 20–30 min",
      "Circuito básico: 3x (10 sentadillas, 8 push-ups apoyadas, 12 bridges)",
      "Movilidad / Yoga 20 min",
      "HIIT suave 12 min (30/30)",
      "Piernas: lunges 3x12",
      "Core + estiramientos 15 min",
      "Descanso activo",
    ],
    intermediate: [
      "Cardio 30–40 min",
      "Fuerza circuito 4 rondas",
      "Movilidad + foam roll 20 min",
      "Intervalos 30/30 x 12",
      "Piernas: squats 4x8-10",
      "Upper body + core",
      "Descanso activo",
    ],
    advanced: [
      "Cardio 45–60 min con intervalos",
      "Fuerza pesada (5x5)",
      "Movilidad avanzada",
      "HIIT avanzado 20–30 min",
      "Piernas intensas",
      "Pliometría / potencia",
      "Recuperación activa",
    ],
  };

  const mealTemplates: MealSet[] = [
    { breakfast: "Avena + fruta", lunch: "Pollo + arroz + ensalada", snack: "Fruta", dinner: "Pescado + vegetales" },
    { breakfast: "Tostadas + huevo", lunch: "Wrap integral", snack: "Yogur", dinner: "Sopa + ensalada" },
    { breakfast: "Batido + avena", lunch: "Ensalada con legumbres", snack: "Hummus + verduras", dinner: "Salteado" },
  ];

  function generatePlan() {
    const cal = estimateCalories();
    const target =
      goal === "lose" ? Math.max(1200, cal - 500) :
      goal === "gain" ? cal + 300 : cal;

    const days: DayPlan[] = Array.from({ length: 30 }, (_, i) => {
      const d = i + 1;
      return {
        day: d,
        workout: (workouts as any)[level][(d - 1) % 7],
        meals: mealTemplates[(d - 1) % mealTemplates.length],
        notes: "Mantén hidratación",
      };
    });

    setPlan({
      meta: { name, age, sex, weight, height, activity, level, goal, cal, target },
      days,
    });

    setDayIndex(1);
  }

  function exportPlanJSON() {
    if (!plan) return;
    const blob = new Blob([JSON.stringify(plan, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${(name || "user")}_fit30_plan.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function printPlan() {
    window.print();
  }

  function clampDay(i: number): number {
    return Math.min(30, Math.max(1, i));
  }

  const pageBg = dark ? "bg-gray-900 text-white" : "bg-gray-50 text-gray-900";
  const cardBg = dark ? "bg-gray-800" : "bg-white";
  const inputBg = dark ? "bg-gray-700 text-white border-gray-600" : "bg-white text-gray-900";

  // ---------------------------------------------------------
  // RENDER
  // ---------------------------------------------------------
  return (
    <div className={`${pageBg} min-h-screen w-full p-6 md:p-12 flex flex-col items-center`}>
      <header className="w-full max-w-6xl mx-auto flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Fit30 — Ponte en forma en 30 días</h1>
          <p className="text-sm opacity-80 mt-1">Plan personalizado en 30 días. Consulta a un profesional si tienes condiciones médicas.</p>
        </div>

        {/* switch */}
        <div className="flex items-center gap-3">
          <div className="text-sm opacity-80">Tema</div>
          <button
            onClick={() => setDark(d => !d)}
            className="w-16 h-8 flex items-center rounded-full p-1 transition-all duration-300 shadow-inner"
            style={{ background: dark ? 'linear-gradient(135deg, #1F2937, #374151)' : 'linear-gradient(135deg, #E5E7EB, #D1D5DB)' }}
            aria-label="Alternar tema claro/oscuro"
          >
            <div
              className="w-6 h-6 rounded-full flex items-center justify-center transform transition-all duration-300 shadow-lg"
              style={{
                background: dark ? 'linear-gradient(135deg, #0F172A, #1E293B)' : 'linear-gradient(135deg, #FFFFFF, #F3F4F6)',
                transform: dark ? 'translateX(32px)' : 'translateX(0px)'
              }}
            >
              {dark ? '🌙' : '☀️'}
            </div>
          </button>
        </div>
      </header>

      <main className="w-full max-w-6xl mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
        <section className={`${cardBg} p-4 rounded-xl shadow md:col-span-1`}>
          <h2 className="font-semibold">Tus datos</h2>

          <div className="space-y-3 mt-3 text-sm">
            <div>
              <label className="text-xs">Nombre</label>
              <input className={`w-full border p-2 rounded mt-1 ${inputBg}`} value={name} onChange={(e) => setName(e.target.value)} />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs">Edad</label>
                <input type="number" className={`w-full border p-2 rounded mt-1 ${inputBg}`} value={age} onChange={(e) => setAge(Number(e.target.value))} />
              </div>

              <div>
                <label className="text-xs">Sexo</label>
                <select className={`w-full border p-2 rounded mt-1 ${inputBg}`} value={sex} onChange={(e) => setSex(e.target.value)}>
                  <option value="male">Hombre</option>
                  <option value="female">Mujer</option>
                  <option value="other">Otro / Prefiero no decir</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs">Peso (kg)</label>
                <input type="number" className={`w-full border p-2 rounded mt-1 ${inputBg}`} value={weight} onChange={(e) => setWeight(Number(e.target.value))} />
              </div>

              <div>
                <label className="text-xs">Altura (cm)</label>
                <input type="number" className={`w-full border p-2 rounded mt-1 ${inputBg}`} value={height} onChange={(e) => setHeight(Number(e.target.value))} />
              </div>
            </div>

            <div>
              <label className="text-xs">Actividad diaria</label>
              <select className={`w-full border p-2 rounded mt-1 ${inputBg}`} value={activity} onChange={(e) => setActivity(e.target.value)}>
                <option value="sedentary">Sedentario (poca o ninguna actividad)</option>
                <option value="light">Ligera (caminar ocasionalmente)</option>
                <option value="moderate">Moderada (ejercicio 3-5 días/sem)</option>
                <option value="active">Activa (ejercicio diario)</option>
              </select>
            </div>

            <div>
              <label className="text-xs">Nivel de entrenamiento</label>
              <select className={`w-full border p-2 rounded mt-1 ${inputBg}`} value={level} onChange={(e) => setLevel(e.target.value)}>
                <option value="beginner">Principiante</option>
                <option value="intermediate">Intermedio</option>
                <option value="advanced">Avanzado</option>
              </select>
            </div>

            <div>
              <label className="text-xs">Objetivo</label>
              <select className={`w-full border p-2 rounded mt-1 ${inputBg}`} value={goal} onChange={(e) => setGoal(e.target.value)}>
                <option value="lose">Bajar de peso</option>
                <option value="fit">Ponerse en forma / tonificar</option>
                <option value="gain">Ganar masa muscular</option>
              </select>
            </div>

            <div className="flex gap-2">
              <button className="flex-1 bg-blue-600 text-white py-2 rounded" onClick={generatePlan}>Generar plan 30 días</button>
              <button className="flex-1 border py-2 rounded" onClick={() => { setPlan(null); setDayIndex(1); setNotes(""); localStorage.removeItem('fit30_state_v2'); }}>Reset</button>
            </div>

            <div className="text-xs text-gray-500 mt-2">Calorías estimadas: <strong>{estimateCalories()}</strong> kcal/d</div>
          </div>
        </section>

        <section className={`${cardBg} p-4 rounded-xl shadow md:col-span-2`}>
          {!plan && (
            <div className="text-center py-16 text-gray-500" style={{ padding: "16px" }}>Crea tu plan con tus datos y objetivos.</div>
          )}

          {plan && (
            <div>
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold">Plan de {plan.meta.name || name || 'usuario'}</h2>
                  <div className="text-sm text-gray-400">Objetivo: {plan.meta.goal} • Meta calórica: {plan.meta.target} kcal/d</div>
                </div>

                <div className="flex gap-2">
                  <button className="px-3 py-1 border rounded" onClick={exportPlanJSON}>Exportar JSON</button>
                  <button className="px-3 py-1 border rounded" onClick={printPlan}>Imprimir</button>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className={`${dark ? 'md:col-span-2 bg-gray-700 p-3 rounded' : 'md:col-span-2 bg-gray-50 p-3 rounded'}`}>
                  <div className="flex items-center gap-2">
                    <button className="px-3 py-1 rounded border" onClick={() => setDayIndex(d => clampDay(d - 1))}>Anterior</button>
                    <div className="font-semibold">Día {dayIndex} de 30</div>
                    <button className="px-3 py-1 rounded border" onClick={() => setDayIndex(d => clampDay(d + 1))}>Siguiente</button>
                  </div>

                  <div className="mt-3">
                    <h3 className="font-semibold">Entrenamiento</h3>
                    <p className="mt-1">{plan.days[dayIndex - 1].workout}</p>

                    <h3 className="font-semibold mt-3">Comidas sugeridas</h3>
                    <ul className="mt-1 text-sm space-y-1">
                      <li>Desayuno: {plan.days[dayIndex - 1].meals.breakfast}</li>
                      <li>Almuerzo: {plan.days[dayIndex - 1].meals.lunch}</li>
                      <li>Merienda: {plan.days[dayIndex - 1].meals.snack}</li>
                      <li>Cena: {plan.days[dayIndex - 1].meals.dinner}</li>
                    </ul>

                    <h3 className="font-semibold mt-3">Notas</h3>
                    <p className="text-sm">{plan.days[dayIndex - 1].notes}</p>
                  </div>
                </div>

                <aside className={`${dark ? 'bg-gray-700 p-3 rounded' : 'bg-white p-3 rounded border'}`}>
                  <h4 className="font-semibold">Registro diario</h4>
                  <div className="mt-2 text-sm">Escribe cómo te sentiste, peso o medidas.</div>
                  <textarea className={`w-full border rounded mt-2 p-2 text-sm ${inputBg}`} rows={4} value={notes} onChange={(e) => setNotes(e.target.value)} />
                  <button className="w-full bg-green-600 text-white py-2 rounded mt-3" onClick={() => alert('Día registrado (simulado)')}>Registrar día</button>

                  <div className="mt-3 text-xs text-gray-400">Tip: toma fotos y medidas cada semana para ver progreso real.</div>
                </aside>
              </div>

              <div className="mt-6">
                <h4 className="font-semibold">Resumen - Semana 1</h4>
                <div className="mt-2 grid grid-cols-2 md:grid-cols-4 gap-2">
                  {plan.days.slice(0, 7).map(d => (
                    <div key={d.day} className={`${dark ? 'p-2 rounded bg-gray-700 text-sm' : 'p-2 rounded border text-sm'}`}>
                      <div className="font-semibold">Día {d.day}</div>
                      <div className="truncate">{d.workout}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-6 text-xs text-gray-400">
                <strong>Disclaimer:</strong> Planes generales. Consulta un profesional si tienes condiciones médicas.
              </div>
            </div>
          )}
        </section>
      </main>

      <footer className="w-full max-w-6xl mx-auto mt-8 text-center text-sm text-gray-500">© Fit30 — Generado por Didi</footer>
    </div>
  );
}
