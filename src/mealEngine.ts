import type {
  DayPlan,
  DietaryProfile,
  Meal,
  MealSlot,
  WeeklyPlan,
} from "./types.js";

export type GroceryItem = {
  name: string;
  grams: number;
};

function normalizeText(value: string): string {
  return value.trim().toLowerCase();
}

export function isMealAllowed(meal: Meal, profile: DietaryProfile): boolean {
  if (
    profile.maxPrepMinutes !== undefined &&
    meal.prepMinutes > profile.maxPrepMinutes
  ) {
    return false;
  }

  const blockedAllergens = new Set(
    profile.excludedAllergens.map(normalizeText)
  );
  const dislikedIngredients = new Set(
    profile.dislikedIngredients.map(normalizeText)
  );

  for (const item of meal.ingredients) {
    const normalizedIngredient = normalizeText(item.name);
    if (dislikedIngredients.has(normalizedIngredient)) {
      return false;
    }

    if (item.allergens) {
      for (const allergen of item.allergens) {
        if (blockedAllergens.has(normalizeText(allergen))) {
          return false;
        }
      }
    }
  }

  return true;
}

export function filterMeals(meals: Meal[], profile: DietaryProfile): Meal[] {
  return meals.filter((meal) => isMealAllowed(meal, profile));
}

export function buildGroceryList(plan: WeeklyPlan): GroceryItem[] {
  const totals = new Map<string, number>();

  for (const day of plan.days) {
    for (const meal of Object.values(day.meals)) {
      if (!meal) {
        continue;
      }

      for (const item of meal.ingredients) {
        const key = normalizeText(item.name);
        const current = totals.get(key) ?? 0;
        totals.set(key, current + Math.max(0, item.grams));
      }
    }
  }

  return Array.from(totals.entries())
    .filter(([, grams]) => grams > 0)
    .map(([name, grams]) => ({ name, grams }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export function swapMealInPlan(
  plan: WeeklyPlan,
  dayName: string,
  slot: MealSlot,
  replacementMeal: Meal
): WeeklyPlan {
  const updatedDays: DayPlan[] = plan.days.map((day) => {
    if (day.day !== dayName) {
      return day;
    }

    return {
      ...day,
      meals: {
        ...day.meals,
        [slot]: replacementMeal,
      },
    };
  });

  return {
    ...plan,
    days: updatedDays,
  };
}
