export type MealSlot = "breakfast" | "lunch" | "dinner" | "snack";

export type IngredientAmount = {
  name: string;
  grams: number;
  allergens?: string[];
};

export type Meal = {
  id: string;
  name: string;
  slot: MealSlot;
  prepMinutes: number;
  ingredients: IngredientAmount[];
  prepSteps: string[];
};

export type DietaryProfile = {
  excludedAllergens: string[];
  dislikedIngredients: string[];
  maxPrepMinutes?: number;
};

export type DayPlan = {
  day: string;
  meals: Partial<Record<MealSlot, Meal>>;
};

export type WeeklyPlan = {
  id: string;
  days: DayPlan[];
};

export type GroceryStore = {
  id: string;
  name: string;
  address: string;
  distanceMiles?: number;
};

export type ChatRole = "user" | "assistant";

export type ChatMessage = {
  id: string;
  role: ChatRole;
  content: string;
  createdAt: string;
  attachedPlanId?: string;
};

export type ChatSession = {
  id: string;
  title: string;
  updatedAt: string;
  profile: DietaryProfile;
  messages: ChatMessage[];
  plans: WeeklyPlan[];
  activePlanId?: string;
  zipCode?: string;
  nearbyStores?: GroceryStore[];
};
