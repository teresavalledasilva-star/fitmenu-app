import React, { useEffect, useMemo, useState } from "react";

const STORAGE_KEYS = {
  recipes: "fitmenu_v1_recipes",
  menu: "fitmenu_v1_menu",
  shoppingChecked: "fitmenu_v1_shopping_checked",
  trainingDays: "fitmenu_v1_training_days",
  goalProfile: "fitmenu_v1_goal_profile",
};

const DAYS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];

const DEFAULT_RECIPES = [
  {
    id: "rec-1",
    name: "Porridge proteico con frutos rojos",
    mealType: "desayuno",
    kcal: 430,
    protein: 34,
    carbs: 48,
    fat: 10,
    ingredients: ["70 g copos de avena", "250 ml leche semidesnatada", "30 g proteína whey", "80 g frutos rojos"],
    steps: "Cuece la avena con la leche, retira del fuego, mezcla la proteína y corona con los frutos rojos.",
  },
  {
    id: "rec-2",
    name: "Pollo al horno con patata y crema de calabacín",
    mealType: "comida",
    kcal: 590,
    protein: 48,
    carbs: 56,
    fat: 16,
    ingredients: ["180 g pechuga de pollo", "180 g patata", "200 g calabacín", "10 ml aceite de oliva"],
    steps: "Asa el pollo y la patata; tritura el calabacín cocido con especias para evitar ensalada plana.",
  },
  {
    id: "rec-3",
    name: "Merluza al papillote con pasta integral y pesto",
    mealType: "cena",
    kcal: 510,
    protein: 42,
    carbs: 49,
    fat: 14,
    ingredients: ["200 g merluza", "60 g pasta integral", "15 g pesto", "100 g tomate triturado"],
    steps: "Cuece la pasta, haz la merluza al vapor o papillote y mezcla con tomate y pesto ligero.",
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
    `- Tipo: ${recipe.mealType}`,
    `- Macros: ${recipe.kcal} kcal | ${recipe.protein}g P | ${recipe.carbs}g HC | ${recipe.fat}g G`,
    "",
    "## Ingredientes",
    ...(recipe.ingredients || []).map((i) => `- ${i}`),
    "",
    "## Preparación",
    recipe.steps || "Sin notas.",
  ].join("\n");
}

function buildWeeklyMenu(recipes, trainingDays) {
  const byType = {
    desayuno: recipes.filter((r) => r.mealType === "desayuno"),
    comida: recipes.filter((r) => r.mealType === "comida"),
    cena: recipes.filter((r) => r.mealType === "cena"),
  };

  const menu = {};
  DAYS.forEach((day, idx) => {
    const isTraining = Boolean(trainingDays[day]);
    menu[day] = {
      training: isTraining,
      desayuno: byType.desayuno[idx % Math.max(byType.desayuno.length, 1)]?.id || null,
      comida: byType.comida[idx % Math.max(byType.comida.length, 1)]?.id || null,
      cena: byType.cena[idx % Math.max(byType.cena.length, 1)]?.id || null,
    };
  });
  return menu;
}

export default function FitMenuApp() {
  const [recipes, setRecipes] = useState(() => readStorage(STORAGE_KEYS.recipes, DEFAULT_RECIPES));
  const [trainingDays, setTrainingDays] = useState(() =>
    readStorage(STORAGE_KEYS.trainingDays, DEFAULT_TRAINING)
  );
  const [menu, setMenu] = useState(() => {
    const saved = readStorage(STORAGE_KEYS.menu, null);
    return saved || buildWeeklyMenu(DEFAULT_RECIPES, DEFAULT_TRAINING);
  });
  const [checkedItems, setCheckedItems] = useState(() =>
    readStorage(STORAGE_KEYS.shoppingChecked, {})
  );
  const [goalProfile, setGoalProfile] = useState(() =>
    readStorage(STORAGE_KEYS.goalProfile, {
      mode: "recomp-ligera",
      trainingKcal: 2050,
      restKcal: 1800,
    })
  );

  const [newRecipe, setNewRecipe] = useState({
    name: "",
    mealType: "comida",
    kcal: 500,
    protein: 40,
    carbs: 45,
    fat: 14,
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
      ["desayuno", "comida", "cena"].forEach((meal) => {
        const rec = recipeMap[slot[meal]];
        (rec?.ingredients || []).forEach((ing) => {
          const key = ing.trim();
          if (key) counts[key] = (counts[key] || 0) + 1;
        });
      });
    });
    return Object.entries(counts);
  }, [menu, recipeMap]);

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
    setNewRecipe({
      name: "",
      mealType: "comida",
      kcal: 500,
      protein: 40,
      carbs: 45,
      fat: 14,
      ingredientsText: "",
      steps: "",
    });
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
        if (Array.isArray(data.recipes)) setRecipes(data.recipes);
        if (data.menu) setMenu(data.menu);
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
    <div style={{ maxWidth: 980, margin: "0 auto", padding: 24, fontFamily: "system-ui, sans-serif" }}>
      <header style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
        <div>
          <h1 style={{ margin: 0 }}>FitMenu & Compra (Persistente)</h1>
          <p style={{ margin: "4px 0 0", color: "#555" }}>
            Guardado automático en localStorage · Recomposición ligera (déficit suave + volumen limpio)
          </p>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <button onClick={() => setMenu(buildWeeklyMenu(recipes, trainingDays))}>
            Regenerar semana
          </button>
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
                onClick={() => setTrainingDays((prev) => ({ ...prev, [day]: !prev[day] }))}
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
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 12 }}>
          {DAYS.map((day) => {
            const slot = menu[day] || {};
            return (
              <div key={day} style={{ border: "1px solid #ddd", borderRadius: 8, padding: 12 }}>
                <strong>{day}</strong> {slot.training ? "· 💪 Entreno" : "· 🧘 Descanso"}
                {["desayuno", "comida", "cena"].map((meal) => (
                  <div key={meal} style={{ marginTop: 8 }}>
                    <label style={{ fontSize: 12, color: "#555", display: "block" }}>{meal}</label>
                    <select
                      value={slot[meal] || ""}
                      onChange={(e) =>
                        setMenu((prev) => ({
                          ...prev,
                          [day]: { ...prev[day], [meal]: e.target.value },
                        }))
                      }
                      style={{ width: "100%" }}
                    >
                      {recipes
                        .filter((r) => r.mealType === meal)
                        .map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.name} ({r.kcal} kcal)
                          </option>
                        ))}
                    </select>
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </section>

      <section style={{ marginTop: 28, display: "grid", gridTemplateColumns: "1.3fr 1fr", gap: 20 }}>
        <div>
          <h2>Recetario y exportación</h2>
          <form onSubmit={handleAddRecipe} style={{ display: "grid", gap: 8, marginBottom: 16 }}>
            <input
              placeholder="Nombre de la receta"
              value={newRecipe.name}
              onChange={(e) => setNewRecipe({ ...newRecipe, name: e.target.value })}
            />
            <div style={{ display: "flex", gap: 8 }}>
              <select
                value={newRecipe.mealType}
                onChange={(e) => setNewRecipe({ ...newRecipe, mealType: e.target.value })}
              >
                <option value="desayuno">Desayuno</option>
                <option value="comida">Comida</option>
                <option value="cena">Cena</option>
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
              placeholder="Un ingrediente por línea"
              value={newRecipe.ingredientsText}
              onChange={(e) => setNewRecipe({ ...newRecipe, ingredientsText: e.target.value })}
            />
            <textarea
              rows={2}
              placeholder="Preparación"
              value={newRecipe.steps}
              onChange={(e) => setNewRecipe({ ...newRecipe, steps: e.target.value })}
            />
            <button type="submit">Guardar receta</button>
          </form>

          {recipes.map((recipe) => (
            <div key={recipe.id} style={{ border: "1px solid #e5e5e5", borderRadius: 8, padding: 12, marginBottom: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
                <div>
                  <strong>{recipe.name}</strong> · <span style={{ color: "#666" }}>{recipe.mealType}</span>
                  <div style={{ fontSize: 13, color: "#444" }}>
                    {recipe.kcal} kcal · {recipe.protein}g P · {recipe.carbs}g HC · {recipe.fat}g G
                  </div>
                </div>
                <div style={{ display: "flex", gap: 6 }}>
                  <button onClick={() => handleExportRecipeMd(recipe)}>Exportar receta (.md)</button>
                  <button onClick={() => handleExportRecipeJson(recipe)}>JSON</button>
                </div>
              </div>
            </div>
          ))}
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
