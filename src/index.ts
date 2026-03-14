#!/usr/bin/env node

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";

// --- Mock Data ---

const MOCK_PRODUCTS: Record<string, Array<{ name: string; price: string; aisle: string }>> = {
  default: [
    { name: "Publix Brand Whole Milk (1 gal)", price: "$3.99", aisle: "Dairy, Aisle 4" },
    { name: "Publix Brand Large Eggs (12 ct)", price: "$2.79", aisle: "Dairy, Aisle 4" },
    { name: "Publix Brand Butter (1 lb)", price: "$4.49", aisle: "Dairy, Aisle 4" },
  ],
  bread: [
    { name: "Publix White Sandwich Bread (20 oz)", price: "$2.49", aisle: "Bakery, Aisle 7" },
    { name: "Nature's Own Honey Wheat Bread (20 oz)", price: "$3.99", aisle: "Bakery, Aisle 7" },
    { name: "Dave's Killer Bread 21 Whole Grains (27 oz)", price: "$5.99", aisle: "Bakery, Aisle 7" },
  ],
  chicken: [
    { name: "Publix Boneless Skinless Chicken Breasts (per lb)", price: "$4.99/lb", aisle: "Meat, Aisle 1" },
    { name: "Publix Whole Rotisserie Chicken", price: "$6.99", aisle: "Deli, Hot Foods" },
    { name: "Tyson Frozen Chicken Nuggets (32 oz)", price: "$8.49", aisle: "Frozen, Aisle 12" },
  ],
  produce: [
    { name: "Bananas (per lb)", price: "$0.29/lb", aisle: "Produce, Aisle 2" },
    { name: "Strawberries (1 lb)", price: "$3.99", aisle: "Produce, Aisle 2" },
    { name: "Bagged Romaine Lettuce (10 oz)", price: "$2.49", aisle: "Produce, Aisle 2" },
  ],
};

const MOCK_STORES = [
  {
    id: "FL-001",
    name: "Publix Super Market at Brickell City Centre",
    address: "701 S Miami Ave, Miami, FL 33130",
    phone: "(305) 381-8200",
    hours: "Mon-Sun 7:00 AM - 11:00 PM",
    zip: "33130",
    city: "Miami",
  },
  {
    id: "FL-002",
    name: "Publix Super Market at Dadeland",
    address: "9055 SW 72nd St, Miami, FL 33173",
    phone: "(305) 670-0434",
    hours: "Mon-Sun 7:00 AM - 11:00 PM",
    zip: "33173",
    city: "Miami",
  },
  {
    id: "GA-001",
    name: "Publix Super Market at Peachtree Battle",
    address: "2355 Peachtree Rd NE, Atlanta, GA 30305",
    phone: "(404) 816-0230",
    hours: "Mon-Sun 7:00 AM - 10:00 PM",
    zip: "30305",
    city: "Atlanta",
  },
  {
    id: "FL-003",
    name: "Publix Super Market at Tallahassee",
    address: "1415 Timberlane Rd, Tallahassee, FL 32312",
    phone: "(850) 893-3695",
    hours: "Mon-Sun 7:00 AM - 10:00 PM",
    zip: "32312",
    city: "Tallahassee",
  },
  {
    id: "SC-001",
    name: "Publix Super Market at Mount Pleasant",
    address: "1721 Highway 17 N, Mount Pleasant, SC 29464",
    phone: "(843) 881-5556",
    hours: "Mon-Sun 7:00 AM - 10:00 PM",
    zip: "29464",
    city: "Mount Pleasant",
  },
];

const MOCK_DEALS: Record<string, Array<{ name: string; original_price: string; sale_price: string; savings: string }>> = {
  produce: [
    { name: "Strawberries, 1 lb", original_price: "$4.99", sale_price: "$2.99", savings: "$2.00" },
    { name: "Blueberries, 1 pint", original_price: "$5.49", sale_price: "$3.00", savings: "$2.49" },
    { name: "Asparagus, per lb", original_price: "$3.99/lb", sale_price: "$1.99/lb", savings: "$2.00/lb" },
  ],
  meat: [
    { name: "Publix Boneless Chicken Breasts, per lb", original_price: "$5.99/lb", sale_price: "$3.99/lb", savings: "$2.00/lb" },
    { name: "USDA Choice Beef Sirloin Steak, per lb", original_price: "$10.99/lb", sale_price: "$7.99/lb", savings: "$3.00/lb" },
    { name: "Atlantic Salmon Fillets, per lb", original_price: "$12.99/lb", sale_price: "$8.99/lb", savings: "$4.00/lb" },
  ],
  dairy: [
    { name: "Publix Large Eggs, 18 ct", original_price: "$4.99", sale_price: "$3.49", savings: "$1.50" },
    { name: "Tillamook Shredded Cheese, 8 oz", original_price: "$3.99", sale_price: "$2.50", savings: "$1.49" },
    { name: "Chobani Greek Yogurt, 5.3 oz", original_price: "$1.69", sale_price: "$1.00", savings: "$0.69" },
  ],
  bakery: [
    { name: "Publix Deli Sub on 6-inch Roll", original_price: "$6.99", sale_price: "$5.49", savings: "$1.50" },
    { name: "Publix Bakery Croissants, 6 ct", original_price: "$5.49", sale_price: "$3.99", savings: "$1.50" },
  ],
  snacks: [
    { name: "Lay's Potato Chips, 8 oz", original_price: "$4.99", sale_price: "$2.50", savings: "$2.49" },
    { name: "Kind Bars, 6 ct", original_price: "$8.99", sale_price: "$5.99", savings: "$3.00" },
    { name: "Oreo Cookies, 15.35 oz", original_price: "$4.49", sale_price: "$2.99", savings: "$1.50" },
  ],
  beverages: [
    { name: "Coca-Cola Products, 2 liter", original_price: "$2.29", sale_price: "$1.25", savings: "$1.04" },
    { name: "Publix Spring Water, 24 pk", original_price: "$5.99", sale_price: "$3.99", savings: "$2.00" },
    { name: "Tropicana Orange Juice, 52 oz", original_price: "$5.49", sale_price: "$3.50", savings: "$1.99" },
  ],
};

// --- Helper Functions ---

function searchProducts(query: string): Array<{ name: string; price: string; aisle: string }> {
  const q = query.toLowerCase();
  // Try to find a matching category first
  for (const [key, products] of Object.entries(MOCK_PRODUCTS)) {
    if (key !== "default" && q.includes(key)) {
      return products;
    }
  }
  // Check individual product names across all categories
  const allProducts = Object.values(MOCK_PRODUCTS).flat();
  const matches = allProducts.filter((p) => p.name.toLowerCase().includes(q));
  if (matches.length > 0) return matches;
  // Fall back to default results
  return MOCK_PRODUCTS.default.map((p) => ({
    ...p,
    name: `${p.name} (result for "${query}")`,
  }));
}

function findStores(location: string): typeof MOCK_STORES {
  const loc = location.toLowerCase().trim();
  // Match by zip code
  const byZip = MOCK_STORES.filter((s) => s.zip === loc);
  if (byZip.length > 0) return byZip;
  // Match by city name
  const byCity = MOCK_STORES.filter((s) => s.city.toLowerCase().includes(loc));
  if (byCity.length > 0) return byCity;
  // Return all stores as fallback
  return MOCK_STORES;
}

function getDeals(category?: string): Array<{ name: string; original_price: string; sale_price: string; savings: string }> {
  if (!category) {
    // Return a sample from each category
    return Object.values(MOCK_DEALS).flat().slice(0, 8);
  }
  const cat = category.toLowerCase();
  for (const [key, deals] of Object.entries(MOCK_DEALS)) {
    if (key.includes(cat) || cat.includes(key)) {
      return deals;
    }
  }
  // Return all deals if category not found
  return Object.values(MOCK_DEALS).flat();
}

// --- MCP Server Setup ---

const server = new Server(
  {
    name: "mcp-publix",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "product_search",
        description:
          "Search for products available at Publix grocery stores. Returns product name, price, and aisle location.",
        inputSchema: {
          type: "object",
          properties: {
            query: {
              type: "string",
              description:
                'The product name or category to search for (e.g., "bread", "chicken", "organic milk")',
            },
          },
          required: ["query"],
        },
      },
      {
        name: "store_finder",
        description:
          "Find Publix grocery store locations near a zip code or city. Returns store address, hours, and phone number.",
        inputSchema: {
          type: "object",
          properties: {
            location: {
              type: "string",
              description:
                'A zip code or city name to search near (e.g., "33130", "Miami", "Atlanta")',
            },
          },
          required: ["location"],
        },
      },
      {
        name: "weekly_deals",
        description:
          "Get the current weekly deals and specials at Publix. Optionally filter by category. Returns item name, original price, sale price, and savings.",
        inputSchema: {
          type: "object",
          properties: {
            category: {
              type: "string",
              description:
                'Optional category to filter deals by (e.g., "produce", "meat", "dairy", "snacks", "beverages", "bakery"). Omit to get deals across all categories.',
            },
          },
          required: [],
        },
      },
    ],
  };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  if (name === "product_search") {
    const query = (args as { query: string }).query;
    if (!query || typeof query !== "string") {
      return {
        content: [{ type: "text", text: "Error: 'query' parameter is required and must be a string." }],
        isError: true,
      };
    }
    const results = searchProducts(query);
    const formatted = results
      .map((p) => `- **${p.name}**\n  Price: ${p.price}\n  Location: ${p.aisle}`)
      .join("\n\n");
    return {
      content: [
        {
          type: "text",
          text: `Product search results for "${query}" at Publix:\n\n${formatted}`,
        },
      ],
    };
  }

  if (name === "store_finder") {
    const location = (args as { location: string }).location;
    if (!location || typeof location !== "string") {
      return {
        content: [{ type: "text", text: "Error: 'location' parameter is required and must be a string." }],
        isError: true,
      };
    }
    const stores = findStores(location);
    const formatted = stores
      .map(
        (s) =>
          `- **${s.name}** (Store #${s.id})\n  Address: ${s.address}\n  Phone: ${s.phone}\n  Hours: ${s.hours}`
      )
      .join("\n\n");
    return {
      content: [
        {
          type: "text",
          text: `Publix stores near "${location}":\n\n${formatted}`,
        },
      ],
    };
  }

  if (name === "weekly_deals") {
    const category = (args as { category?: string }).category;
    const deals = getDeals(category);
    const heading = category
      ? `Publix weekly deals in category "${category}":`
      : "Publix weekly deals (all categories):";
    const formatted = deals
      .map(
        (d) =>
          `- **${d.name}**\n  Original: ${d.original_price}  |  Sale: ${d.sale_price}  |  You save: ${d.savings}`
      )
      .join("\n\n");
    return {
      content: [
        {
          type: "text",
          text: `${heading}\n\n${formatted}`,
        },
      ],
    };
  }

  return {
    content: [{ type: "text", text: `Error: Unknown tool "${name}"` }],
    isError: true,
  };
});

// --- Start ---

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  // Server is now running and listening on stdio
}

main().catch((err) => {
  console.error("Fatal error starting mcp-publix server:", err);
  process.exit(1);
});
