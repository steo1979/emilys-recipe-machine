"use client";

import { useMemo, useState } from "react";

const cuisineProfiles = {
  cozy: {
    label: "Cozy comfort",
    title: ["Skillet", "Cozy", "Golden", "Sunday"],
    methods: ["saute", "roast", "simmer", "bake"],
    aromatics: ["onion", "garlic", "butter", "black pepper"],
    pantry: ["olive oil", "salt", "stock", "lemon"],
    finishers: ["fresh herbs", "cracked pepper", "parmesan", "toasted crumbs"],
    directions: [
      "Warm a large pan and build a base with the aromatic ingredients.",
      "Add the heartier ingredients first so they brown and soften.",
      "Fold in faster-cooking ingredients and a splash of liquid to bring everything together.",
      "Finish with a bright topper so the dish tastes balanced instead of heavy."
    ]
  },
  fresh: {
    label: "Bright and fresh",
    title: ["Zesty", "Garden", "Citrus", "Fresh"],
    methods: ["toss", "char", "steam", "flash saute"],
    aromatics: ["shallot", "garlic", "lemon zest", "olive oil"],
    pantry: ["sea salt", "yogurt", "vinegar", "honey"],
    finishers: ["mint", "parsley", "lemon juice", "chili flakes"],
    directions: [
      "Prep everything before you start so the final dish stays vivid and crisp.",
      "Cook only the ingredients that benefit from heat and keep the rest lively.",
      "Whisk a quick sauce from pantry staples to connect the flavors.",
      "Toss and taste at the end, adding acid and herbs right before serving."
    ]
  },
  spicy: {
    label: "Warm and spicy",
    title: ["Fiery", "Smoky", "Spiced", "Chili-Kissed"],
    methods: ["sear", "caramelize", "reduce", "broil"],
    aromatics: ["garlic", "ginger", "chili paste", "scallions"],
    pantry: ["soy sauce", "brown sugar", "lime", "neutral oil"],
    finishers: ["sesame seeds", "cilantro", "extra chili oil", "lime wedges"],
    directions: [
      "Start with a hot pan so the ingredients pick up color quickly.",
      "Stir in the spicy base once the first layer is browned and fragrant.",
      "Balance the heat with something savory and a touch of sweetness.",
      "Serve with a cooling or acidic garnish to keep the flavor rounded."
    ]
  },
  weekend: {
    label: "Weekend dinner",
    title: ["Rustic", "Dinner Party", "Roasted", "Chef's"],
    methods: ["roast", "braise", "glaze", "finish in the oven"],
    aromatics: ["garlic", "shallot", "thyme", "olive oil"],
    pantry: ["white wine", "stock", "mustard", "butter"],
    finishers: ["herb salad", "pan sauce", "flaky salt", "creme fraiche"],
    directions: [
      "Season generously and let the main ingredients take on color before adding liquid.",
      "Build a simple pan sauce while everything cooks through.",
      "Use the oven or a covered pan to keep the texture tender and cohesive.",
      "Plate with a final spoonful of sauce and a fresh garnish for contrast."
    ]
  }
};

const examplePrompts = [
  {
    wish: "something cozy for dinner",
    ingredients: "chicken, spinach, rice, lemon"
  },
  {
    wish: "a quick lunch wrap",
    ingredients: "beans, avocado, tomato, yogurt"
  },
  {
    wish: "a spicy noodle bowl",
    ingredients: "tofu, mushrooms, noodles, scallions"
  }
];

function titleCase(value) {
  return value.replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function normalizeIngredients(input) {
  return input
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean)
    .filter((item, index, list) => list.indexOf(item) === index)
    .slice(0, 8);
}

function pick(list, index) {
  return list[index % list.length];
}

function inferMeasure(ingredient, index) {
  const value = ingredient.toLowerCase();

  if (
    value.includes("chicken") ||
    value.includes("tofu") ||
    value.includes("salmon") ||
    value.includes("beef") ||
    value.includes("pork")
  ) {
    return `${index % 2 === 0 ? "1 lb" : "2 pieces"} ${ingredient}`;
  }

  if (
    value.includes("rice") ||
    value.includes("beans") ||
    value.includes("spinach") ||
    value.includes("mushrooms") ||
    value.includes("tomato") ||
    value.includes("yogurt") ||
    value.includes("noodles")
  ) {
    return `${index % 2 === 0 ? "1 cup" : "2 cups"} ${ingredient}`;
  }

  if (
    value.includes("lemon") ||
    value.includes("lime") ||
    value.includes("avocado") ||
    value.includes("onion") ||
    value.includes("shallot")
  ) {
    return `${index % 2 === 0 ? "1" : "2"} ${ingredient}`;
  }

  if (
    value.includes("garlic") ||
    value.includes("ginger") ||
    value.includes("thyme") ||
    value.includes("parsley") ||
    value.includes("mint") ||
    value.includes("scallions")
  ) {
    return `${index % 2 === 0 ? "2 tbsp" : "3 tbsp"} ${ingredient}`;
  }

  if (value.includes("oil") || value.includes("vinegar") || value.includes("soy sauce")) {
    return `${index % 2 === 0 ? "1 tbsp" : "2 tbsp"} ${ingredient}`;
  }

  return `${index % 2 === 0 ? "1 cup" : "1/2 cup"} ${ingredient}`;
}

function buildRecipe({ wish, ingredients, mood }) {
  const profile = cuisineProfiles[mood];
  const mainIngredients = ingredients.length > 0 ? ingredients : ["whatever is in the fridge"];
  const lead = pick(profile.title, mainIngredients.length + wish.length);
  const focus = titleCase(mainIngredients.slice(0, 2).join(" and "));
  const requestedDish = wish.trim() ? titleCase(wish.trim()) : "Anytime Meal";
  const title = `${lead} ${focus} for ${requestedDish}`;

  const usedIngredients = [...mainIngredients, ...profile.aromatics.slice(0, 2)];
  const measuredIngredients = usedIngredients.map((ingredient, index) => ({
    name: ingredient,
    amount: inferMeasure(ingredient, index)
  }));
  const pantryHelpers = profile.pantry.slice(0, 3);
  const finisher = pick(profile.finishers, wish.length + mainIngredients.join("").length);
  const method = pick(profile.methods, wish.length + ingredients.length);

  const steps = [
    `${profile.directions[0]} In this version, start with ${measuredIngredients
      .slice(0, 2)
      .map((ingredient) => ingredient.amount)
      .join(" and ")}.`,
    `${profile.directions[1]} Let ${mainIngredients
      .slice(0, 3)
      .join(", ")} carry the dish and cook until the edges look delicious.`,
    `${profile.directions[2]} Use ${pantryHelpers.join(", ")} to create a sauce or broth that fits the ${requestedDish.toLowerCase()} vibe.`,
    `${profile.directions[3]} Finish with ${finisher}.`
  ];

  return {
    title,
    summary: `A ${profile.label.toLowerCase()} recipe idea built around ${mainIngredients.join(
      ", "
    )} with a ${method} approach.`,
    servings: mainIngredients.length <= 3 ? "2 servings" : "3 to 4 servings",
    time: `${15 + mainIngredients.length * 5} minutes`,
    ingredients: measuredIngredients,
    pantryHelpers,
    steps,
    swaps: [
      `If you do not have ${mainIngredients[0]}, swap in another protein or sturdy vegetable.`,
      `For a richer version, add a spoonful of butter, cream, or cheese near the end.`,
      `For a lighter version, lean on citrus, herbs, or extra vegetables instead.`
    ]
  };
}

export default function Home() {
  const [wish, setWish] = useState("something cozy for dinner");
  const [ingredientText, setIngredientText] = useState("chicken, spinach, rice, lemon");
  const [mood, setMood] = useState("cozy");

  const parsedIngredients = useMemo(
    () => normalizeIngredients(ingredientText),
    [ingredientText]
  );
  const recipe = useMemo(
    () => buildRecipe({ wish, ingredients: parsedIngredients, mood }),
    [wish, parsedIngredients, mood]
  );

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,#f4ddff_0%,#eefcf5_38%,#d9f6ea_100%)] px-5 py-8 text-black sm:px-8 lg:px-12">
      <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[1.05fr_0.95fr]">
        <section className="overflow-hidden rounded-[32px] border border-[#8e5db7]/15 bg-[#fcf8ff]/90 p-6 shadow-[0_18px_60px_rgba(98,74,123,0.14)] backdrop-blur sm:p-8">
          <div className="mb-8 flex flex-wrap items-center gap-3">
            <span className="rounded-full border border-[#8e5db7]/15 bg-[#ead7fb] px-3 py-1 text-xs font-semibold uppercase tracking-[0.28em] text-[#5e347f]">
              Emily&apos;s Recipe Machine
            </span>
            <span className="text-sm text-[#5f6472]">
              Turn a few ingredients into a made-for-you recipe idea.
            </span>
          </div>

          <div className="max-w-2xl">
            <h1 className="font-serif text-4xl leading-tight text-[#2a2435] sm:text-6xl">
              Ask for almost any meal. We&apos;ll build a recipe around what you have.
            </h1>
            <p className="mt-4 text-base leading-7 text-[#555d66] sm:text-lg">
              Type the kind of dish you want, add a few ingredients, and the app instantly
              creates a flexible recipe with steps, pantry helpers, and swaps.
            </p>
          </div>

          <div className="mt-8 grid gap-5 rounded-[28px] bg-[#5c3b74] p-5 text-stone-50 sm:p-6">
            <label className="grid gap-2">
              <span className="text-sm font-medium text-[#efe4fb]">What do you want to make?</span>
              <input
                value={wish}
                onChange={(event) => setWish(event.target.value)}
                placeholder="something cozy for dinner"
                className="rounded-2xl border border-[#d7c3eb] bg-white px-4 py-3 text-black outline-none transition placeholder:text-[#7c7288] focus:border-[#b8ffe2] focus:ring-2 focus:ring-[#b8ffe2]"
              />
            </label>

            <label className="grid gap-2">
              <span className="text-sm font-medium text-stone-200">
                Ingredients you already have
              </span>
              <textarea
                value={ingredientText}
                onChange={(event) => setIngredientText(event.target.value)}
                placeholder="chicken, spinach, rice, lemon"
                rows={4}
                className="rounded-2xl border border-[#d7c3eb] bg-white px-4 py-3 text-black outline-none transition placeholder:text-[#7c7288] focus:border-[#b8ffe2] focus:ring-2 focus:ring-[#b8ffe2]"
              />
            </label>

            <div className="grid gap-2">
              <span className="text-sm font-medium text-[#efe4fb]">Recipe mood</span>
              <div className="grid gap-2 sm:grid-cols-2">
                {Object.entries(cuisineProfiles).map(([key, profile]) => {
                  const selected = mood === key;

                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setMood(key)}
                      className={`rounded-2xl border px-4 py-3 text-left transition ${
                        selected
                          ? "border-[#b8ffe2] bg-[#c8f6e2] text-[#21352d]"
                          : "border-white/12 bg-white/10 text-white hover:bg-white/15"
                      }`}
                    >
                      <div className="font-semibold">{profile.label}</div>
                      <div className="mt-1 text-sm opacity-80">
                        {profile.methods.slice(0, 2).join(" • ")}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mt-6">
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#7d7591]">
              Try an example
            </p>
            <div className="mt-3 flex flex-wrap gap-3">
              {examplePrompts.map((example) => (
                <button
                  key={example.wish}
                  type="button"
                  onClick={() => {
                    setWish(example.wish);
                    setIngredientText(example.ingredients);
                  }}
                  className="rounded-full border border-[#8e5db7]/15 bg-white px-4 py-2 text-sm text-[#5c4c70] shadow-sm transition hover:-translate-y-0.5 hover:bg-[#f5ecff] hover:shadow-md"
                >
                  {titleCase(example.wish)}
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="rounded-[32px] border border-[#7e57a8]/20 bg-[#9f7bc2] p-6 text-black shadow-[0_20px_70px_rgba(79,52,110,0.28)] sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-black/70">
                Generated Recipe
              </p>
              <h2 className="mt-3 font-serif text-3xl leading-tight sm:text-4xl">
                {recipe.title}
              </h2>
            </div>
            <div className="rounded-2xl bg-white/45 px-4 py-3 text-right text-sm">
              <div>{recipe.time}</div>
              <div className="text-black/70">{recipe.servings}</div>
            </div>
          </div>

          <p className="mt-4 max-w-2xl text-base leading-7 text-black/80">{recipe.summary}</p>

          <div className="mt-6 flex flex-wrap gap-2">
            {parsedIngredients.length > 0 ? (
              parsedIngredients.map((ingredient) => (
                <span
                  key={ingredient}
                  className="rounded-full bg-[#d6ffed]/55 px-3 py-1.5 text-sm text-black"
                >
                  {ingredient}
                </span>
              ))
            ) : (
              <span className="rounded-full bg-[#d6ffed]/55 px-3 py-1.5 text-sm text-black">
                Add a few ingredients to sharpen the recipe.
              </span>
            )}
          </div>

          <div className="mt-8 grid gap-4 lg:grid-cols-2">
            <div className="rounded-[24px] bg-white/35 p-5">
              <h3 className="text-lg font-semibold">Use these ingredients</h3>
              <ul className="mt-4 grid gap-2 text-sm text-black/80">
                {recipe.ingredients.map((ingredient) => (
                  <li key={ingredient.amount}>• {ingredient.amount}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-[24px] bg-white/35 p-5">
              <h3 className="text-lg font-semibold">Pantry helpers</h3>
              <ul className="mt-4 grid gap-2 text-sm text-black/80">
                {recipe.pantryHelpers.map((item) => (
                  <li key={item}>• {item}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-4 rounded-[24px] bg-[#eefcf5] p-5 text-stone-900">
            <h3 className="text-lg font-semibold">How to make it</h3>
            <ol className="mt-4 grid gap-3 text-sm leading-6 text-[#4f5a59]">
              {recipe.steps.map((step, index) => (
                <li key={step} className="flex gap-3">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#5c3b74] text-xs font-semibold text-white">
                    {index + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="mt-4 rounded-[24px] border border-white/14 bg-white/35 p-5">
            <h3 className="text-lg font-semibold">Easy swaps</h3>
            <ul className="mt-4 grid gap-2 text-sm leading-6 text-black/80">
              {recipe.swaps.map((swap) => (
                <li key={swap}>• {swap}</li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    </main>
  );
}
