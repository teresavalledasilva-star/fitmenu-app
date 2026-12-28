import React, { useEffect, useMemo, useState } from "react";

const STORAGE_KEYS = {
  recipes: "fitmenu_v2_recipes",
  menu: "fitmenu_v2_menu",
  shoppingChecked: "fitmenu_v2_shopping_checked",
  trainingDays: "fitmenu_v2_training_days",
  goalProfile: "fitmenu_v2_goal_profile",
};

const LEGACY_KEYS = {
  recipes: "fitmenu_v1_recipes",
  menu: "fitmenu_v1_menu",
  shoppingChecked: "fitmenu_v1_shopping_checked",
  trainingDays: "fitmenu_v1_training_days",
  goalProfile: "fitmenu_v1_goal_profile",
};

const DAYS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];
const MEAL_TYPES = ["desayuno", "comida", "merienda", "cena"];
const MEAL_LABELS = {
  desayuno: "Desayuno",
  comida: "Comida",
  merienda: "Merienda",
  cena: "Cena",
};

const DEFAULT_RECIPES = [
  {
    id: "rec-1",
    name: "Porridge proteico con frutos rojos",
    mealType: "desayuno",
    kcal: 430,
    protein: 34,
    carbs: 48,
    fat: 10,
    ingredients: [
      "70 g copos de avena",
      "250 ml leche semidesnatada",
      "30 g proteína whey",
      "80 g frutos rojos",
    ],
    steps:
      "1. Cuece la avena con la leche a fuego medio 5-7 min removiendo.\n2. Retira del fuego, deja templar 1 min y mezcla la proteína.\n3. Sirve con los frutos rojos por encima.",
  },
  {
    id: "rec-2",
    name: "Tostadas integrales con huevos revueltos y yogur griego",
    mealType: "desayuno",
    kcal: 410,
    protein: 30,
    carbs: 42,
    fat: 12,
    ingredients: [
      "2 rebanadas pan integral",
      "2 huevos + 1 clara",
      "100 g yogur natural 0%",
      "5 ml aceite de oliva",
    ],
    steps:
      "1. Tuesta el pan.\n2. Cuaja los huevos y la clara a fuego suave con una gota de AOVE.\n3. Acompaña con el yogur.",
  },
  {
    id: "rec-3",
    name: "Pollo al horno con patata y crema de calabacín",
    mealType: "comida",
    kcal: 590,
    protein: 48,
    carbs: 56,
    fat: 16,
    ingredients: [
      "180 g pechuga de pollo",
      "180 g patata",
      "200 g calabacín",
      "10 ml aceite de oliva",
    ],
    steps:
      "1. Hornea el pollo salpimentado y especiado junto con la patata en dados (25-30 min a 200 °C).\n2. Cuece el calabacín y tritúralo con sal, ajo en polvo y un chorrito de aceite.",
  },
  {
    id: "rec-4",
    name: "Bowl de arroz integral, salmón y crema de zanahoria",
    mealType: "comida",
    kcal: 620,
    protein: 42,
    carbs: 58,
    fat: 22,
    ingredients: [
      "70 g arroz integral (en seco)",
      "150 g salmón",
      "180 g zanahoria",
      "1 cucharadita salsa de soja",
    ],
    steps:
      "1. Cuece el arroz integral.\n2. Haz el salmón a la plancha o airfryer (8-10 min).\n3. Cuece y tritura la zanahoria como crema base y monta el bowl.",
  },
  {
    id: "rec-5",
    name: "Queso fresco batido con cacao y plátano",
    mealType: "merienda",
    kcal: 260,
    protein: 24,
    carbs: 31,
    fat: 4,
    ingredients: [
      "200 g queso fresco batido 0%",
      "1 plátano pequeño",
      "5 g cacao puro desgrasado",
    ],
    steps:
      "1. Mezcla el queso batido con el cacao puro hasta integrar.\n2. Añade el plátano en rodajas o chafa un poco dentro.",
  },
  {
    id: "rec-6",
    name: "Yogur proteico con crema de cacahuete y canela",
    mealType: "merienda",
    kcal: 240,
    protein: 22,
    carbs: 16,
    fat: 9,
    ingredients: [
      "180 g yogur griego ligero / skyr",
      "10 g crema de cacahuete 100%",
      "Canela al gusto",
    ],
    steps:
      "1. Sirve el skyr o yogur en un bol.\n2. Remata con la crema de cacahuete y espolvorea canela.",
  },
  {
    id: "rec-7",
    name: "Merluza al papillote con pasta integral y pesto",
    mealType: "cena",
    kcal: 510,
    protein: 42,
    carbs: 49,
    fat: 14,
    ingredients: [
      "200 g merluza",
      "60 g pasta integral",
      "15 g pesto",
      "100 g tomate triturado",
    ],
    steps:
      "1. Cuece la pasta integral.\n2. Envuelve la merluza con especias y limón en papel de horno o estuche y hazla 10-12 min.\n3. Mezcla la pasta con el tomate y el pesto.",
  },
  {
    id: "rec-8",
    name: "Tortilla de espinacas y gambas con pan integral",
    mealType: "cena",
    kcal: 460,
    protein: 40,
    carbs: 34,
    fat: 16,
    ingredients: [
      "2 huevos + 2 claras",
      "120 g gambas peladas",
      "120 g espinacas",
      "60 g pan integral",
    ],
    steps:
      "1. Saltea las espinacas y las gambas 2 min.\n2. Vierte los huevos batidos y cuaja la tortilla.\n3. Sirve con el pan tostado.",
  },
];

const DEFAULT_TRAINING = {
  Lunes: true,
  Martes: true,
  Miércoles: false,
  Jueves: true,
  Viernes: true,
  Sábado: false,
  Domingo: false,
};

function readStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function readWithLegacyFallback(newKey, legacyKey, fallback) {
  const current = readStorage(newKey, null);
  if (current !== null) return current;
  return readStorage(legacyKey, fallback);
}

function downloadFile(filename, content, mime = "text/plain;charset=utf-8") {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function recipeToMarkdown(recipe) {
  return [
    `# ${recipe.name}`,
    `- Tipo: ${MEAL_LABELS[recipe.mealType] || recipe.mealType}`,
    `- Macros: ${recipe.kcal} kcal | ${recipe.protein}g P | ${recipe.carbs}g HC | ${recipe.fat}g G`,
    "",
    "## Ingredientes",
    ...(recipe.ingredients || []).map((i) => `- ${i}`),
    "",
    "## Pasos de preparación",
    recipe.steps || "Sin pasos registrados.",
  ].join("\n");
}

function pickMealId(list, idx, offset = 0) {
  if (!list.length) return null;
  return list[(idx + offset) % list.length].id;
}

function buildWeeklyMenu(recipes, trainingDays, seedOffset = 0) {
  const byType = {
    desayuno: recipes.filter((r) => r.mealType === "desayuno"),
    comida: recipes.filter((r) => r.mealType === "comida"),
    merienda: recipes.filter((r) => r.mealType === "merienda"),
    cena: recipes.filter((r) => r.mealType === "cena"),
  };

  const menu = {};
  DAYS.forEach((day, idx) => {
    const isTraining = Boolean(trainingDays[day]);
    menu[day] = {
      training: isTraining,
      desayuno: pickMealId(byType.desayuno, idx, seedOffset),
      comida: pickMealId(byType.comida, idx, seedOffset),
      merienda: pickMealId(byType.merienda, idx, seedOffset),
      cena: pickMealId(byType.cena, idx, seedOffset),
    };
  });
  return menu;
}

function normalizeMenu(rawMenu, recipes, trainingDays) {
  const fallback = buildWeeklyMenu(recipes, trainingDays);
  const normalized = {};
  DAYS.forEach((day) => {
    const current = rawMenu?.[day] || {};
    normalized[day] = {
      training:
        typeof current.training === "boolean"
          ? current.training
          : Boolean(trainingDays[day]),
      desayuno: current.desayuno ?? fallback[day].desayuno,
      comida: current.comida ?? fallback[day].comida,
      merienda: current.merienda ?? fallback[day].merienda,
      cena: current.cena ?? fallback[day].cena,
    };
  });
  return normalized;
}

export default function FitMenuApp() {
  const [recipes, setRecipes] = useState(() =>
    readWithLegacyFallback(STORAGE_KEYS.recipes, LEGACY_KEYS.recipes, DEFAULT_RECIPES)
  );
  const [trainingDays, setTrainingDays] = useState(() =>
    readWithLegacyFallback(
      STORAGE_KEYS.trainingDays,
      LEGACY_KEYS.trainingDays,
      DEFAULT_TRAINING
    )
  );
  const [menu, setMenu] = useState(() => {
    const saved = readWithLegacyFallback(STORAGE_KEYS.menu, LEGACY_KEYS.menu, null);
    return normalizeMenu(saved, DEFAULT_RECIPES, DEFAULT_TRAINING);
  });
  const [checkedItems, setCheckedItems] = useState(() =>
    readWithLegacyFallback(
      STORAGE_KEYS.shoppingChecked,
      LEGACY_KEYS.shoppingChecked,
      {}
    )
  );
  const [goalProfile, setGoalProfile] = useState(() =>
    readWithLegacyFallback(STORAGE_KEYS.goalProfile, LEGACY_KEYS.goalProfile, {
      mode: "recomp-ligera",
      trainingKcal: 2050,
      restKcal: 1800,
    })
  );

  const [regenOffset, setRegenOffset] = useState(1);
  const [openRecipeId, setOpenRecipeId] = useState(null);
  const [newRecipe, setNewRecipe] = useState({
    name: "",
    mealType: "merienda",
    kcal: 280,
    protein: 25,
    carbs: 24,
    fat: 8,
    ingredientsText: "",
    steps: "",
  });

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.recipes, JSON.stringify(recipes));
  }, [recipes]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.menu, JSON.stringify(menu));
  }, [menu]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.trainingDays, JSON.stringify(trainingDays));
  }, [trainingDays]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.shoppingChecked, JSON.stringify(checkedItems));
  }, [checkedItems]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.goalProfile, JSON.stringify(goalProfile));
  }, [goalProfile]);

  const recipeMap = useMemo(() => {
    const map = {};
    recipes.forEach((r) => {
      map[r.id] = r;
    });
    return map;
  }, [recipes]);

  const shoppingList = useMemo(() => {
    const counts = {};
    DAYS.forEach((day) => {
      const slot = menu[day];
      if (!slot) return;
      MEAL_TYPES.forEach((meal) => {
        const rec = recipeMap[slot[meal]];
        (rec?.ingredients || []).forEach((ing) => {
          const key = ing.trim();
          if (key) counts[key] = (counts[key] || 0) + 1;
        });
      });
    });
    return Object.entries(counts);
  }, [menu, recipeMap]);

  const handleRegenerateWeek = () => {
    setMenu(buildWeeklyMenu(recipes, trainingDays, regenOffset));
    setRegenOffset((n) => n + 1);
  };

  const handleSwapMeal = (day, mealType, recipeId) => {
    setMenu((prev) => ({
      ...prev,
      [day]: {
        ...prev[day],
        [mealType]: recipeId,
      },
    }));
  };

  const handleQuickAlternative = (day, mealType) => {
    const candidates = recipes.filter((r) => r.mealType === mealType);
    if (candidates.length <= 1) return;
    const currentId = menu[day]?.[mealType];
    const currentIdx = candidates.findIndex((r) => r.id === currentId);
    const nextRecipe = candidates[(currentIdx + 1) % candidates.length];
    handleSwapMeal(day, mealType, nextRecipe.id);
  };

  const handleAddRecipe = (e) => {
    e.preventDefault();
    if (!newRecipe.name.trim()) return;
    const created = {
      id: `rec-${Date.now()}`,
      name: newRecipe.name.trim(),
      mealType: newRecipe.mealType,
      kcal: Number(newRecipe.kcal) || 0,
      protein: Number(newRecipe.protein) || 0,
      carbs: Number(newRecipe.carbs) || 0,
      fat: Number(newRecipe.fat) || 0,
      ingredients: newRecipe.ingredientsText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      steps: newRecipe.steps.trim(),
    };
    setRecipes((prev) => [created, ...prev]);
    setOpenRecipeId(created.id);
    setNewRecipe({
      name: "",
      mealType: "merienda",
      kcal: 280,
      protein: 25,
      carbs: 24,
      fat: 8,
      ingredientsText: "",
      steps: "",
    });
  };

  const handleUpdateRecipeSteps = (recipeId, steps) => {
    setRecipes((prev) =>
      prev.map((r) => (r.id === recipeId ? { ...r, steps } : r))
    );
  };

  const handleExportRecipeMd = (recipe) => {
    const slug = recipe.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    downloadFile(`${slug || "receta"}.md`, recipeToMarkdown(recipe), "text/markdown;charset=utf-8");
  };

  const handleExportRecipeJson = (recipe) => {
    const slug = recipe.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    downloadFile(`${slug || "receta"}.json`, JSON.stringify(recipe, null, 2), "application/json");
  };

  const handleExportBackup = () => {
    downloadFile(
      "fitmenu-backup.json",
      JSON.stringify({ recipes, menu, trainingDays, goalProfile, checkedItems }, null, 2),
      "application/json"
    );
  };

  const handleImportBackup = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result));
        if (Array.isArray(data.recipes)) {
          setRecipes(data.recipes);
          if (data.menu) setMenu(normalizeMenu(data.menu, data.recipes, data.trainingDays || trainingDays));
        } else if (data.menu) {
          setMenu(normalizeMenu(data.menu, recipes, data.trainingDays || trainingDays));
        }
        if (data.trainingDays) setTrainingDays(data.trainingDays);
        if (data.goalProfile) setGoalProfile(data.goalProfile);
        if (data.checkedItems) setCheckedItems(data.checkedItems);
      } catch {
        alert("El archivo JSON no tiene un formato válido.");
      }
    };
    reader.readAsText(file);
  };

  return (
    <div style={{ maxWidth: 1080, margin: "0 auto", padding: 24, fontFamily: "system-ui, sans-serif" }}>
      <header style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
        <div>
          <h1 style={{ margin: 0 }}>FitMenu & Compra</h1>
          <p style={{ margin: "4px 0 0", color: "#555" }}>
            Desayuno, comida, merienda y cena · Selector manual · Pasos de preparación · localStorage
          </p>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <button onClick={handleRegenerateWeek}>Regenerar semana</button>
          <button onClick={handleExportBackup}>Exportar backup JSON</button>
          <label style={{ cursor: "pointer", border: "1px solid #ccc", padding: "4px 8px" }}>
            Importar JSON
            <input type="file" accept="application/json" onChange={handleImportBackup} hidden />
          </label>
        </div>
      </header>

      <section style={{ marginTop: 20 }}>
        <h2>Días de entreno (objetivo diario)</h2>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {DAYS.map((day) => {
            const active = Boolean(trainingDays[day]);
            return (
              <button
                key={day}
                onClick={() =>
                  setTrainingDays((prev) => {
                    const nextActive = !prev[day];
                    setMenu((m) => ({
                      ...m,
                      [day]: { ...m[day], training: nextActive },
                    }));
                    return { ...prev, [day]: nextActive };
                  })
                }
                style={{
                  padding: "6px 10px",
                  fontWeight: active ? 700 : 400,
                  border: active ? "2px solid #111" : "1px solid #bbb",
                }}
              >
                {day}: {active ? `Entreno (~${goalProfile.trainingKcal} kcal)` : `Descanso (~${goalProfile.restKcal} kcal)`}
              </button>
            );
          })}
        </div>
      </section>

      <section style={{ marginTop: 24 }}>
        <h2>Menú semanal</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(270px, 1fr))", gap: 12 }}>
          {DAYS.map((day) => {
            const slot = menu[day] || {};
            const totalKcal = MEAL_TYPES.reduce(
              (acc, meal) => acc + (recipeMap[slot[meal]]?.kcal || 0),
              0
            );
            return (
              <div key={day} style={{ border: "1px solid #ddd", borderRadius: 8, padding: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <strong>{day}</strong>
                  <span style={{ fontSize: 12, color: "#555" }}>
                    {slot.training ? "💪 Entreno" : "🧘 Descanso"} · {totalKcal} kcal
                  </span>
                </div>
                {MEAL_TYPES.map((meal) => {
                  const options = recipes.filter((r) => r.mealType === meal);
                  const selectedRecipe = recipeMap[slot[meal]];
                  return (
                    <div key={meal} style={{ marginTop: 8 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <label style={{ fontSize: 12, color: "#555" }}>{MEAL_LABELS[meal]}</label>
                        {options.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleQuickAlternative(day, meal)}
                            style={{ fontSize: 11, padding: "1px 6px" }}
                          >
                            Cambiar
                          </button>
                        )}
                      </div>
                      <select
                        value={slot[meal] || ""}
                        onChange={(e) => handleSwapMeal(day, meal, e.target.value)}
                        style={{ width: "100%", marginTop: 2 }}
                      >
                        {options.map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.name} ({r.kcal} kcal)
                          </option>
                        ))}
                      </select>
                      {selectedRecipe?.steps && (
                        <details style={{ marginTop: 4, fontSize: 12, color: "#444" }}>
                          <summary style={{ cursor: "pointer" }}>Ver pasos</summary>
                          <div style={{ whiteSpace: "pre-line", marginTop: 4 }}>
                            {selectedRecipe.steps}
                          </div>
                        </details>
                      )}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </section>

      <section style={{ marginTop: 28, display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 20 }}>
        <div>
          <h2>Recetario, pasos y exportación</h2>
          <form onSubmit={handleAddRecipe} style={{ display: "grid", gap: 8, marginBottom: 16 }}>
            <input
              placeholder="Nombre de la receta"
              value={newRecipe.name}
              onChange={(e) => setNewRecipe({ ...newRecipe, name: e.target.value })}
            />
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <select
                value={newRecipe.mealType}
                onChange={(e) => setNewRecipe({ ...newRecipe, mealType: e.target.value })}
              >
                {MEAL_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {MEAL_LABELS[type]}
                  </option>
                ))}
              </select>
              <input
                type="number"
                placeholder="Kcal"
                value={newRecipe.kcal}
                onChange={(e) => setNewRecipe({ ...newRecipe, kcal: e.target.value })}
              />
              <input
                type="number"
                placeholder="Proteína g"
                value={newRecipe.protein}
                onChange={(e) => setNewRecipe({ ...newRecipe, protein: e.target.value })}
              />
            </div>
            <textarea
              rows={3}
              placeholder="Ingredientes (uno por línea)"
              value={newRecipe.ingredientsText}
              onChange={(e) => setNewRecipe({ ...newRecipe, ingredientsText: e.target.value })}
            />
            <textarea
              rows={3}
              placeholder="Pasos de preparación (uno por línea)"
              value={newRecipe.steps}
              onChange={(e) => setNewRecipe({ ...newRecipe, steps: e.target.value })}
            />
            <button type="submit">Guardar receta</button>
          </form>

          {recipes.map((recipe) => {
            const isOpen = openRecipeId === recipe.id;
            return (
              <div
                key={recipe.id}
                style={{ border: "1px solid #e5e5e5", borderRadius: 8, padding: 12, marginBottom: 10 }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
                  <div>
                    <strong>{recipe.name}</strong> ·{" "}
                    <span style={{ color: "#666" }}>{MEAL_LABELS[recipe.mealType] || recipe.mealType}</span>
                    <div style={{ fontSize: 13, color: "#444" }}>
                      {recipe.kcal} kcal · {recipe.protein}g P · {recipe.carbs}g HC · {recipe.fat}g G
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    <button onClick={() => setOpenRecipeId(isOpen ? null : recipe.id)}>
                      {isOpen ? "Ocultar pasos" : "Pasos"}
                    </button>
                    <button onClick={() => handleExportRecipeMd(recipe)}>Exportar receta (.md)</button>
                    <button onClick={() => handleExportRecipeJson(recipe)}>JSON</button>
                  </div>
                </div>

                {isOpen && (
                  <div style={{ marginTop: 10, paddingTop: 10, borderTop: "1px solid #eee" }}>
                    <div style={{ fontSize: 12, color: "#555", marginBottom: 4 }}>
                      Ingredientes: {(recipe.ingredients || []).join(", ") || "—"}
                    </div>
                    <label style={{ fontSize: 12, color: "#555", display: "block", marginBottom: 4 }}>
                      Pasos de preparación (editable)
                    </label>
                    <textarea
                      rows={4}
                      style={{ width: "100%" }}
                      value={recipe.steps || ""}
                      onChange={(e) => handleUpdateRecipeSteps(recipe.id, e.target.value)}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div>
          <h2>Lista de la compra</h2>
          <ul style={{ listStyle: "none", padding: 0 }}>
            {shoppingList.map(([item, count]) => {
              const checked = Boolean(checkedItems[item]);
              return (
                <li key={item} style={{ marginBottom: 6 }}>
                  <label style={{ textDecoration: checked ? "line-through" : "none", cursor: "pointer" }}>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        setCheckedItems((prev) => ({ ...prev, [item]: !prev[item] }))
                      }
                    />{" "}
                    {item} {count > 1 ? `(x${count})` : ""}
                  </label>
                </li>
              );
            })}
          </ul>
        </div>
      </section>
    </div>
  );
}
