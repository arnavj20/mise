import { OsmGroceryStoreLocator } from "./storeLocator.js";

async function main() {
  const zip = process.argv[2] ?? "98103";
  const locator = new OsmGroceryStoreLocator();
  const stores = await locator.findStoresByZip(zip);
  console.log(`Nearby stores for ${zip}:`, stores);
}

main();
