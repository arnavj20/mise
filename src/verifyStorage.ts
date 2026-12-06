import { FileChatStorage } from "./chatStorage.js";
import type { ChatSession } from "./types.js";

async function main() {
  const storage = new FileChatStorage();

  const session: ChatSession = {
    id: "chat-001",
    title: "Nut-free 20-min weeknight prep",
    updatedAt: new Date().toISOString(),
    profile: {
      excludedAllergens: ["peanut", "dairy"],
      dislikedIngredients: ["mushrooms"],
      maxPrepMinutes: 25,
    },
    messages: [
      {
        id: "msg-1",
        role: "user",
        content: "Plan my week without peanuts, dairy, or mushrooms.",
        createdAt: new Date().toISOString(),
      },
      {
        id: "msg-2",
        role: "assistant",
        content: "Here is your nut-free, dairy-free meal prep plan.",
        createdAt: new Date().toISOString(),
        attachedPlanId: "plan-1",
      },
    ],
    plans: [
      {
        id: "plan-1",
        days: [
          {
            day: "Monday",
            meals: {
              dinner: {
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
            },
          },
        ],
      },
    ],
    activePlanId: "plan-1",
  };

  await storage.saveSession(session);

  // Simulate reopening the app with a fresh storage instance
  const reopenedStorage = new FileChatStorage();
  const restored = await reopenedStorage.getSessionById("chat-001");

  console.log("Restored session title:", restored?.title);
  console.log("Restored messages count:", restored?.messages.length);
  console.log("Restored active plan ID:", restored?.activePlanId);
}

main();
