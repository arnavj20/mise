import {
  buildGroceryList,
  filterMeals,
  swapMealInPlan,
} from "./mealEngine.js";
import type { DietaryProfile, Meal, WeeklyPlan } from "./types.js";

const profile: DietaryProfile = {
  excludedAllergens: ["peanut", "dairy"],
  dislikedIngredients: ["mushrooms"],
  maxPrepMinutes: 25,
};

const sampleMeals: Meal[] = [
  {
    id: "m1",
    name: "Lemon Herb Chicken Bowl",
    slot: "dinner",
    prepMinutes: 20,
    ingredients: [
      { name: "Chicken Breast", grams: 200 },
      { name: "Jasmine Rice", grams: 150 },
    ],
    prepSteps: ["Season chicken", "Pan sear and serve with rice"],
  },
  {
    id: "m2",
    name: "Peanut Tofu Stir Fry",
    slot: "dinner",
    prepMinutes: 20,
    ingredients: [
      { name: "Tofu", grams: 180 },
      { name: "Peanut Sauce", grams: 40, allergens: ["Peanut"] },
    ],
    prepSteps: ["Stir fry tofu with sauce"],
  },
  {
    id: "m3",
    name: "Chickpea Spinach Bowl",
    slot: "lunch",
    prepMinutes: 15,
    ingredients: [
      { name: "Chickpeas", grams: 160 },
      { name: "Jasmine Rice", grams: 100 },
    ],
    prepSteps: ["Warm chickpeas and spinach over rice"],
  },
];

const safeMeals = filterMeals(sampleMeals, profile);
console.log("Safe meals:", safeMeals.map((m) => m.name));

const [dinnerMeal, lunchMeal] = safeMeals;
if (!dinnerMeal || !lunchMeal) {
  throw new Error("Expected at least two safe meals in sample data");
}

const initialPlan: WeeklyPlan = {
  id: "plan-1",
  days: [
    {
      day: "Monday",
      meals: {
        lunch: lunchMeal,
        dinner: dinnerMeal,
      },
    },
  ],
};

console.log("Grocery list:", buildGroceryList(initialPlan));

const swappedPlan = swapMealInPlan(initialPlan, "Monday", "dinner", lunchMeal);
console.log("After swap grocery list:", buildGroceryList(swappedPlan));
