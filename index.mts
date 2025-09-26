// @ts-check
import { PrismaClient } from "./generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import d from "dotenv";
d.config({ quiet: true });

console.log("Connecting to database:", process.env.DATABASE_URL);

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });

await prisma.$connect();

// delete all to make example idempotent
await prisma.testItem.deleteMany();

// Create 60 000 items
const createdItems = Array.from({ length: 60000 }, (_, i) => ({ value: i + 1 }));
await prisma.testItem.createMany({ data: createdItems });

// Fetch all items, works
const items = await prisma.testItem.findMany();
console.log(`Fetched ${items.length} items`);

// Fetch via in operator, works
const fetchedItems = await prisma.testItem.findMany({
    where: {
        id: { in: items.map((item) => item.id) },
    },
});
console.log(`Fetched ${fetchedItems.length} items via in operator`);

// Update them, does not work
// This fails with "The query parameter limit supported by your database is exceeded."
const updatedItems = await prisma.testItem.updateMany({
    where: {
        id: { in: items.map((item) => item.id) },
    },
    data: {
        value: 0,
    },
});
console.log(`Updated ${updatedItems.count} items via in operator`);

process.exit(0);