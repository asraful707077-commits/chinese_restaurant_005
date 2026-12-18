// server.ts
import "dotenv/config";
import express from "express";
import crypto2 from "node:crypto";
import fs2 from "node:fs";
import path2 from "node:path";
import { z as z2 } from "zod";

// server/store.ts
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

// server/seedData.ts
var IMG_HERO = "/src/assets/images/hero_suyan_table_1797610723717.jpg";
var IMG_DUMPLINGS = "/src/assets/images/dish_soup_dumplings_1797610725174.jpg";
var IMG_DUCK = "/src/assets/images/dish_tea_duck_1797610725811.jpg";
var IMG_NOODLES = "/src/assets/images/dish_hand_noodles_1797610725799.jpg";
var daysAgoIso = (days, hourOffset = 0) => {
  const d = /* @__PURE__ */ new Date();
  d.setDate(d.getDate() - days);
  d.setHours(12 + hourOffset, 15, 0, 0);
  return d.toISOString();
};
var futureDate = (daysAhead) => {
  const d = /* @__PURE__ */ new Date();
  d.setDate(d.getDate() + daysAhead);
  return d.toISOString().slice(0, 10);
};
function createInitialStore() {
  const settings = {
    name: "S\xF9 Y\xE1n",
    chineseName: "\u7D20\u8A00",
    tagline: "Contemporary Jiangnan & Tea-House Gastronomy",
    email: "concierge@suyandining.com",
    phone: "+1 (415) 555-0194",
    address: "428 Waverly Courtyard, Jackson Square",
    city: "San Francisco, CA 94111",
    currency: "USD",
    currencySymbol: "$",
    taxRate: 0.08625,
    deliveryFee: 8,
    freeDeliveryThreshold: 85,
    deliveryEnabled: true,
    pickupEnabled: true,
    reservationsEnabled: true,
    openingHours: [
      { day: "Tuesday \u2013 Thursday", hours: "11:30 AM \u2013 2:30 PM \xB7 5:00 PM \u2013 10:00 PM" },
      { day: "Friday \u2013 Saturday", hours: "11:30 AM \u2013 3:00 PM \xB7 5:00 PM \u2013 11:00 PM" },
      { day: "Sunday", hours: "10:30 AM \u2013 3:00 PM \xB7 5:00 PM \u2013 9:30 PM" },
      { day: "Monday", hours: "Closed for broth curing & tea sourcing" }
    ]
  };
  const categories = [
    { id: "cat-starters", name: "Signature Starters", chineseName: "\u96C5\u5E8F\u524D\u83DC", slug: "signature-starters", description: "Chilled botanicals, aged vinegars, and delicate cold-smoked plates to awaken the palate.", sortOrder: 1 },
    { id: "cat-soups", name: "Traditional Soups", chineseName: "\u53E4\u6CD5\u7096\u6C64", slug: "traditional-soups", description: "Double-boiled earthenware broths clarified patiently over twelve hours.", sortOrder: 2 },
    { id: "cat-dumplings", name: "Handmade Dumplings", chineseName: "\u624B\u4F5C\u70B9\u5FC3", slug: "handmade-dumplings", description: "Eighteen-pleat silk wrappers rolled to order and steamed in cedar baskets.", sortOrder: 3 },
    { id: "cat-noodles", name: "Wok-Fried Noodles", chineseName: "\u624B\u62C9\u9762\u70B9", slug: "wok-fried-noodles", description: "Stone-milled wheat ribbons blistered with scallion oil, sesame, and black vinegar.", sortOrder: 4 },
    { id: "cat-rice", name: "Signature Fried Rice", chineseName: "\u94C1\u91DC\u7092\u996D", slug: "signature-fried-rice", description: "High-flame heirloom jasmine rice infused with cured aromatics and smoky wok hei.", sortOrder: 5 },
    { id: "cat-chicken", name: "Chinese Chicken", chineseName: "\u6C5F\u5357\u79BD\u80B4", slug: "chinese-chicken", description: "Pasture-raised heritage poultry poached, tea-smoked, or wok-glazed in Shaoxing.", sortOrder: 6 },
    { id: "cat-beef", name: "Premium Beef", chineseName: "\u5FA1\u9009\u548C\u725B", slug: "premium-beef", description: "Dry-aged cuts paired with black peppercorn, preserved plum, and wild fungi.", sortOrder: 7 },
    { id: "cat-seafood", name: "Seafood Selection", chineseName: "\u4E1C\u6D77\u81F3\u9C9C", slug: "seafood-selection", description: "Day-boat Pacific crab, jade abalone, and steamed line-caught sea bass.", sortOrder: 8 },
    { id: "cat-vegetarian", name: "Vegetarian Collection", chineseName: "\u6E05\u6B22\u65F6\u852C", slug: "vegetarian-collection", description: "Monastic Suzhou vegetable craft elevating heirloom tofu, bamboo, and morels.", sortOrder: 9 },
    { id: "cat-chef", name: "Chef's Signature", chineseName: "\u4E3B\u53A8\u81FB\u9009", slug: "chefs-signature", description: "House-defining dishes shaped by four generations of Hangzhou culinary memory.", sortOrder: 10 },
    { id: "cat-desserts", name: "Desserts", chineseName: "\u6E05\u751C\u6536\u5C3E", slug: "desserts", description: "Osmanthus jellies, roasted sesame confections, and chilled almond creams.", sortOrder: 11 },
    { id: "cat-beverages", name: "Beverages", chineseName: "\u8317\u8336\u4F73\u917F", slug: "beverages", description: "Single-mountain Wuyi oolongs, cold-brewed Dragon Well, and botanical tonics.", sortOrder: 12 }
  ];
  const products = [
    {
      id: "dish-tea-duck",
      categoryId: "cat-chef",
      name: "Jasmine Tea-Smoked Duck",
      chineseName: "\u8309\u8389\u8336\u718F\u9E2D",
      description: "48-hour air-dried Sonoma duck breast smoked over Fuzhou jasmine leaves and camphor wood, served with charred scallion oil, plum blossom reduction, and lotus crisp.",
      story: "Our founding dish balances crisp mahogany lacquer with a whisper of wild floral smoke\u2014carved tableside in the evening and served chilled for midday tea.",
      price: 54,
      imageUrl: IMG_DUCK,
      accentHue: "#7A3E2E",
      ingredients: ["Sonoma Duck Breast", "Fuzhou Jasmine Tea", "Aged Chinkiang Vinegar", "Smoked Plum", "Lotus Root", "Charred Scallion"],
      dietaryTags: ["Signature", "Chef Special", "Popular"],
      spiceLevel: 0,
      available: true,
      featured: true,
      prepMinutes: 26,
      servingNote: "Served for two \xB7 Pairs with roasted Da Hong Pao",
      customizations: [
        { name: "Portion", required: true, options: [{ label: "Half Duck Breast", priceDelta: 0 }, { label: "Whole Tableside Duck", priceDelta: 48 }] },
        { name: "Accompaniments", required: false, options: [{ label: "Extra Mandarin Pancakes", priceDelta: 6 }, { label: "House Plum Jam Jar", priceDelta: 9 }] }
      ],
      salesCount: 184
    },
    {
      id: "dish-crab-xlb",
      categoryId: "cat-dumplings",
      name: "Golden Crab Roe Xiaolongbao",
      chineseName: "\u87F9\u7C89\u5C0F\u7B3C\u5305",
      description: "Six whisper-thin hand-pleated soup dumplings filled with heritage pork, sweet Dungeness crab roe, and twelve-hour Shaoxing gelatin broth.",
      story: "Each wrapper is rolled to 5 grams with eighteen even pleats so the golden broth lifts cleanly without tearing.",
      price: 24,
      imageUrl: IMG_DUMPLINGS,
      accentHue: "#B78442",
      ingredients: ["Dungeness Crab Roe", "Heritage Pork Shoulder", "Young Ginger", "Shaoxing Wine", "Unbleached Wheat Flour"],
      dietaryTags: ["Signature", "Shellfish", "Popular"],
      spiceLevel: 0,
      available: true,
      featured: true,
      prepMinutes: 14,
      servingNote: "6 pieces \xB7 Served with aged black vinegar & ginger threads",
      customizations: [
        { name: "Basket Size", required: true, options: [{ label: "Standard (6 pcs)", priceDelta: 0 }, { label: "Sharing (10 pcs)", priceDelta: 14 }] },
        { name: "Dipping Oil", required: false, options: [{ label: "House Ginger Vinegar", priceDelta: 0 }, { label: "Roasted Chili Crisp", priceDelta: 2 }] }
      ],
      salesCount: 262
    },
    {
      id: "dish-silk-noodles",
      categoryId: "cat-noodles",
      name: "Sesame & Black Vinegar Silk Noodles",
      chineseName: "\u9999\u918B\u9EBB\u9171\u624B\u62C9\u9762",
      description: "Hand-pulled wheat ribbons glossed in toasted white sesame, aged Zhenjiang black vinegar, crispy golden shallots, braised wild shiitake, and emerald micro-cilantro.",
      story: "Pulled fresh every two hours before service and dressed while steaming so every strand captures the nutty emulsion.",
      price: 22,
      imageUrl: IMG_NOODLES,
      accentHue: "#4F6659",
      ingredients: ["Hand-Pulled Wheat Noodles", "Toasted White Sesame", "Aged Black Vinegar", "Wild Shiitake", "Crispy Shallot", "Chili Oil"],
      dietaryTags: ["Vegetarian", "Vegan", "Popular"],
      spiceLevel: 1,
      available: true,
      featured: true,
      prepMinutes: 12,
      servingNote: "Served warm or chilled by request",
      customizations: [
        { name: "Spice Level", required: true, options: [{ label: "No Heat", priceDelta: 0 }, { label: "Mild Warmth", priceDelta: 0 }, { label: "Sichuan Tingle", priceDelta: 1 }] },
        { name: "Add Protein", required: false, options: [{ label: "Soft Tea-Smoked Egg", priceDelta: 4 }, { label: "Braised Pork Rag\xF9", priceDelta: 8 }] }
      ],
      salesCount: 215
    },
    {
      id: "dish-lotus-broth",
      categoryId: "cat-soups",
      name: "Clear Lotus & Wild Shrimp Consomm\xE9",
      chineseName: "\u83B2\u85D5\u6E05\u7096\u6D77\u867E\u6C64",
      description: "Crystal-clear double-boiled broth steeped with winter lotus root, Ningxia goji berries, poached white shrimp, and fragrant white pepper.",
      story: "Slow-simmered for ten hours inside sealed clay vessels to preserve purity, aroma, and restorative mineral warmth.",
      price: 26,
      imageUrl: IMG_HERO,
      accentHue: "#658074",
      ingredients: ["Wild White Shrimp", "Winter Lotus Root", "Goji Berry", "Old Ginger", "Spring Water"],
      dietaryTags: ["Gluten-Free", "Shellfish", "Seasonal"],
      spiceLevel: 0,
      available: true,
      featured: true,
      prepMinutes: 15,
      servingNote: "Served in warmed celadon tureen",
      customizations: [
        { name: "Vessel", required: true, options: [{ label: "Individual Bowl", priceDelta: 0 }, { label: "Table Tureen (Serves 3\u20134)", priceDelta: 32 }] }
      ],
      salesCount: 129
    },
    {
      id: "dish-woodear-salad",
      categoryId: "cat-starters",
      name: "Aged Vinegar Wood-Ear & Yuzu Blossom",
      chineseName: "\u9648\u918B\u4E91\u8033\u62CC\u67DA\u9999",
      description: "Crisp mountain wood-ear mushrooms tumbled with julienned winter pear, aged Shanxi vinegar, and pressed yuzu zest.",
      story: "A cool, crisp opening note meant to clear the palate before warm dim sum and wok courses.",
      price: 16,
      accentHue: "#495A52",
      ingredients: ["Mountain Wood-Ear", "Asian Pear", "Shanxi Mature Vinegar", "Yuzu Peel", "Sesame Oil"],
      dietaryTags: ["Vegan", "Vegetarian", "Gluten-Free"],
      spiceLevel: 0,
      available: true,
      featured: false,
      prepMinutes: 8,
      servingNote: "Chilled starter plate",
      customizations: [],
      salesCount: 108
    },
    {
      id: "dish-drunken-pigeon",
      categoryId: "cat-starters",
      name: "Ten-Year Shaoxing Marinated Scallops",
      chineseName: "\u5341\u5E74\u82B1\u96D5\u9189\u5E26\u5B50",
      description: "Hokkaido scallops gently poached and rested overnight in aged Huadiao rice wine, osmanthus honey, and green Sichuan oil.",
      story: "Inspired by classical Suzhou \u201Cdrunken\u201D summer starters, softened with floral wine sweetness.",
      price: 29,
      accentHue: "#8E6D55",
      ingredients: ["Hokkaido Scallop", "10-Year Shaoxing Wine", "Osmanthus Honey", "Green Peppercorn", "Chive"],
      dietaryTags: ["Shellfish", "Signature", "Chef Special"],
      spiceLevel: 1,
      available: true,
      featured: false,
      prepMinutes: 10,
      servingNote: "4 chilled scallops per plate",
      customizations: [],
      salesCount: 94
    },
    {
      id: "dish-morel-soup",
      categoryId: "cat-soups",
      name: "Yunnan Morel & Bamboo Pith Broth",
      chineseName: "\u7F8A\u809A\u83CC\u7AF9\u836A\u6E05\u6C64",
      description: "Foraged mountain morels stuffed with delicate tofu custard suspended inside a golden vegetarian mushroom broth.",
      story: "Zero animal stock\u2014depth comes exclusively from sun-dried porcini, roasted cabbage hearts, and kombu.",
      price: 24,
      accentHue: "#5D5642",
      ingredients: ["Yunnan Morel", "Bamboo Pith", "Silken Tofu", "Dried Porcini", "Chive Blossom"],
      dietaryTags: ["Vegan", "Vegetarian", "Gluten-Free", "Seasonal"],
      spiceLevel: 0,
      available: true,
      featured: false,
      prepMinutes: 16,
      servingNote: "Double-boiled porcelain pot",
      customizations: [],
      salesCount: 82
    },
    {
      id: "dish-truffle-dumplings",
      categoryId: "cat-dumplings",
      name: "Jade Chive & Wild Mushroom Crystal Dumplings",
      chineseName: "\u7FE1\u7FE0\u677E\u9732\u91CE\u83CC\u997A",
      description: "Spinach-tinted translucent dumplings pleated around black trumpet mushrooms, water chestnut, and winter truffle oil.",
      story: "Steamed until luminous and crisp at the bite with sweet bamboo shoot crunch.",
      price: 21,
      accentHue: "#3E6E56",
      ingredients: ["Black Trumpet Mushroom", "Water Chestnut", "Bamboo Shoot", "Spinach Juice", "Black Truffle"],
      dietaryTags: ["Vegetarian", "Vegan"],
      spiceLevel: 0,
      available: true,
      featured: false,
      prepMinutes: 12,
      servingNote: "5 pieces in woven cedar steamer",
      customizations: [],
      salesCount: 147
    },
    {
      id: "dish-shengjian",
      categoryId: "cat-dumplings",
      name: "Pan-Seared Wagyu Shengjianbao",
      chineseName: "\u751F\u714E\u548C\u725B\u5305",
      description: "Feather-light leavened buns blistered in cast iron for a crackling golden base, brimming with roasted bone marrow broth and black sesame.",
      story: "A refined tribute to dawn alley stalls in old Shanghai.",
      price: 26,
      accentHue: "#8D5836",
      ingredients: ["Snake River Wagyu", "Leavened Dough", "Black Sesame", "Scallion", "Roasted Marrow Broth"],
      dietaryTags: ["Popular", "Signature"],
      spiceLevel: 0,
      available: true,
      featured: false,
      prepMinutes: 16,
      servingNote: "4 crisp-bottomed buns \xB7 Served piping hot",
      customizations: [],
      salesCount: 163
    },
    {
      id: "dish-scallion-noodles",
      categoryId: "cat-noodles",
      name: "Slow-Charred Scallion Oil Noodles",
      chineseName: "\u53E4\u6CD5\u8471\u6CB9\u62CC\u9762",
      description: "Silky alkaline noodles dressed in oil infused for four hours with sweet baby scallions, tamari, and cracked white pepper.",
      story: "Simplicity elevated to ceremony\u2014our kitchen\u2019s quietest comfort dish.",
      price: 19,
      accentHue: "#6B6E47",
      ingredients: ["Alkaline Noodles", "Baby Scallions", "Aged Tamari", "Cold-Pressed Peanut Oil", "Rock Sugar"],
      dietaryTags: ["Vegetarian", "Vegan"],
      spiceLevel: 0,
      available: true,
      featured: false,
      prepMinutes: 10,
      servingNote: "Option to add sweet cured pork floss",
      customizations: [],
      salesCount: 118
    },
    {
      id: "dish-crab-rice",
      categoryId: "cat-rice",
      name: "Wok-Heirloom Crab & Egg White Fried Rice",
      chineseName: "\u87F9\u8089\u86CB\u767D\u7092\u996D",
      description: "Day-old Wuchang jasmine rice tossed over roaring flame with whipped egg white pearls, sweet lump crab, and fragrant shallot greens.",
      story: "Every grain dances individually in the bowl\u2014light, snowy, and delicately perfumed.",
      price: 34,
      accentHue: "#9A8564",
      ingredients: ["Wuchang Jasmine Rice", "Dungeness Crab Meat", "Organic Egg White", "Chive", "Yellow Wine"],
      dietaryTags: ["Gluten-Free", "Shellfish", "Signature"],
      spiceLevel: 0,
      available: true,
      featured: false,
      prepMinutes: 14,
      servingNote: "Serves two generously",
      customizations: [],
      salesCount: 152
    },
    {
      id: "dish-olive-rice",
      categoryId: "cat-rice",
      name: "Preserved Olive Leaf & Pine Nut Rice",
      chineseName: "\u6A44\u6984\u83DC\u677E\u5B50\u7092\u996D",
      description: "Teochew olive-leaf paste folded through crisp-edged jasmine rice with toasted Manchurian pine nuts and emerald gai lan stems.",
      story: "Deeply savory and floral, finished with a whisper of aged ginger oil.",
      price: 23,
      accentHue: "#536146",
      ingredients: ["Wuchang Rice", "Preserved Olive Leaf", "Toasted Pine Nuts", "Gai Lan", "Ginger"],
      dietaryTags: ["Vegan", "Vegetarian", "Gluten-Free"],
      spiceLevel: 0,
      available: true,
      featured: false,
      prepMinutes: 12,
      servingNote: "Pairs naturally with braised dishes",
      customizations: [],
      salesCount: 91
    },
    {
      id: "dish-beggar-chicken",
      categoryId: "cat-chicken",
      name: "Lotus-Wrapped Clay-Pot Heritage Chicken",
      chineseName: "\u8377\u9999\u53EB\u5316\u7AE5\u5B50\u9E21",
      description: "Free-range cornish hen stuffed with wild shiitake and dried lily buds, wrapped in fragrant lotus leaf and slow-baked inside sea-salt clay.",
      story: "Cracked open warm at the table, releasing steam perfumed with summer pond leaves.",
      price: 48,
      accentHue: "#87573D",
      ingredients: ["Heritage Chicken", "Fresh Lotus Leaf", "Dried Shiitake", "Lily Buds", "Shaoxing Rice Wine"],
      dietaryTags: ["Signature", "Chef Special", "Gluten-Free"],
      spiceLevel: 0,
      available: true,
      featured: false,
      prepMinutes: 35,
      servingNote: "Serves 2\u20133 guests",
      customizations: [],
      salesCount: 112
    },
    {
      id: "dish-chili-chicken",
      categoryId: "cat-chicken",
      name: "Velvet Chongqing Lantern Chicken",
      chineseName: "\u5BAB\u5EF7\u8106\u76AE\u8FA3\u5B50\u9E21",
      description: "Crispy rice-flour morsels wok-tossed with sun-dried Erjingtiao chilies, aromatic numbing peppercorns, and candied orange peel.",
      story: "Fiery yet restrained\u2014floral citrus notes soften the lingering tingle.",
      price: 29,
      accentHue: "#9B4028",
      ingredients: ["Free-Range Chicken Thigh", "Erjingtiao Chili", "Sichuan Peppercorn", "Orange Peel", "Sesame"],
      dietaryTags: ["Popular", "Gluten-Free"],
      spiceLevel: 3,
      available: true,
      featured: false,
      prepMinutes: 18,
      servingNote: "Aromatic & bold heat",
      customizations: [
        { name: "Heat Calibration", required: true, options: [{ label: "Warm", priceDelta: 0 }, { label: "Traditional Fiery", priceDelta: 0 }] }
      ],
      salesCount: 141
    },
    {
      id: "dish-wagyu-pepper",
      categoryId: "cat-beef",
      name: "Black Pepper & Aged Vinegar A5 Ribeye",
      chineseName: "\u9ED1\u6912\u9648\u918B\u548C\u725B\u7C92",
      description: "Char-seared cubes of marbled wagyu glazed with cracked Kampot black pepper, garlic chips, and sweet aged black vinegar.",
      story: "High-heat sear preserves melting tenderness beneath a glossy caramelized coat.",
      price: 68,
      accentHue: "#4B322C",
      ingredients: ["Miyazaki A5 Ribeye", "Kampot Black Pepper", "Crispy Garlic", "Aged Black Vinegar", "Shishito"],
      dietaryTags: ["Chef Special", "Signature"],
      spiceLevel: 2,
      available: true,
      featured: false,
      prepMinutes: 18,
      servingNote: "Medium rare standard",
      customizations: [
        { name: "Temperature", required: true, options: [{ label: "Medium Rare", priceDelta: 0 }, { label: "Medium", priceDelta: 0 }] }
      ],
      salesCount: 97
    },
    {
      id: "dish-braised-shortrib",
      categoryId: "cat-beef",
      name: "Dongpo-Style 36-Hour Beef Short Rib",
      chineseName: "\u4E1C\u5761\u6162\u7096\u725B\u5C0F\u6392",
      description: "Bone-in short rib braised slowly in aged Shaoxing wine, cinnamon bark, and rock sugar until effortless beneath chopsticks.",
      story: "Translating Hangzhou\u2019s iconic pork glaze onto deeply marbled California beef.",
      price: 58,
      accentHue: "#5C382E",
      ingredients: ["Prime Beef Short Rib", "Shaoxing Wine", "Rock Sugar", "Cassia Bark", "Baby Bok Choy"],
      dietaryTags: ["Signature", "Popular"],
      spiceLevel: 0,
      available: true,
      featured: false,
      prepMinutes: 22,
      servingNote: "Accompanied by steamed lotus leaf buns",
      customizations: [],
      salesCount: 135
    },
    {
      id: "dish-steamed-bass",
      categoryId: "cat-seafood",
      name: "Steamed Line-Caught Branzino with Fermented Ginger",
      chineseName: "\u6E05\u84B8\u91CE\u9C88\u9C7C",
      description: "Whole filleted sea bass steamed gently over green scallion mats and anointed with master-stock soy and sizzling peanut oil.",
      story: "Timed to the exact minute so flesh lifts cleanly in glistening pearls.",
      price: 49,
      accentHue: "#4A6E74",
      ingredients: ["Line-Caught Sea Bass", "Young Ginger", "Fermented Soy", "Scallion", "Cilantro Stem"],
      dietaryTags: ["Gluten-Free", "Chef Special"],
      spiceLevel: 0,
      available: true,
      featured: false,
      prepMinutes: 20,
      servingNote: "Tableside oil infusion",
      customizations: [],
      salesCount: 88
    },
    {
      id: "dish-black-cod",
      categoryId: "cat-seafood",
      name: "Osmanthus Honey & Miso Black Cod",
      chineseName: "\u6842\u82B1\u871C\u70E4\u94F6\u9CD5\u9C7C",
      description: "Line-caught sablefish lacquered in sweet white miso and golden osmanthus blossoms, served over charred cabbage heart.",
      story: "Silky caramelization layered with late-autumn floral fragrance.",
      price: 52,
      accentHue: "#8A6F3E",
      ingredients: ["Pacific Black Cod", "Osmanthus Honey", "White Miso", "Charred Cabbage", "Yuzu"],
      dietaryTags: ["Popular", "Signature"],
      spiceLevel: 0,
      available: true,
      featured: false,
      prepMinutes: 22,
      servingNote: "Flaky glazed fillet",
      customizations: [],
      salesCount: 121
    },
    {
      id: "dish-mapo-tofu",
      categoryId: "cat-vegetarian",
      name: "Aged Pixian Mapo Silken Tofu",
      chineseName: "\u9648\u917F\u8C46\u74E3\u9EBB\u5A46\u8C46\u8150",
      description: "House-pressed mountain spring tofu simmered with three-year fermented broad bean paste, wild maitake mince, and green garlic shoots.",
      story: "Plant-forward depth matching classic Sichuan richness without compromise.",
      price: 23,
      accentHue: "#A14628",
      ingredients: ["Artisan Silken Tofu", "3-Year Pixian Doubanjiang", "Maitake Mushroom", "Green Garlic", "Sichuan Pepper"],
      dietaryTags: ["Vegetarian", "Vegan", "Gluten-Free", "Popular"],
      spiceLevel: 3,
      available: true,
      featured: false,
      prepMinutes: 14,
      servingNote: "Served bubbling in black stoneware",
      customizations: [
        { name: "Spice Level", required: true, options: [{ label: "Gentle", priceDelta: 0 }, { label: "Classic Numbing", priceDelta: 0 }] }
      ],
      salesCount: 158
    },
    {
      id: "dish-braised-cabbage",
      categoryId: "cat-vegetarian",
      name: "Charred Napa Heart & Chestnut Cream",
      chineseName: "\u6817\u84C9\u70E7\u5A03\u5A03\u83DC",
      description: "Sweet baby Napa hearts kissed over binchotan charcoal and rested inside velvety roasted chestnut reduction.",
      story: "Warm, grounding winter dish celebrating quiet monastic hospitality.",
      price: 21,
      accentHue: "#6F744A",
      ingredients: ["Baby Napa Cabbage", "Roasted Chestnut", "Kombu Dashi", "Ginkgo Nut", "Chive Oil"],
      dietaryTags: ["Vegan", "Vegetarian", "Gluten-Free", "Seasonal"],
      spiceLevel: 0,
      available: true,
      featured: false,
      prepMinutes: 15,
      servingNote: "Served warm",
      customizations: [],
      salesCount: 74
    },
    {
      id: "dish-osmanthus-jelly",
      categoryId: "cat-desserts",
      name: "Chilled Osmanthus & White Peach Terrine",
      chineseName: "\u6842\u82B1\u767D\u6843\u51B0\u6676\u7CD5",
      description: "Translucent floral jelly suspended with late-harvest white peach slivers and served beside smoked almond milk.",
      story: "A cool, weightless finale shaped like afternoon sunlight over West Lake.",
      price: 15,
      accentHue: "#C48A5A",
      ingredients: ["Osmanthus Flowers", "White Peach", "Rock Sugar", "Bitter Almond Milk", "Mint"],
      dietaryTags: ["Vegetarian", "Vegan", "Gluten-Free"],
      spiceLevel: 0,
      available: true,
      featured: false,
      prepMinutes: 6,
      servingNote: "Chilled glass vessel",
      customizations: [],
      salesCount: 109
    },
    {
      id: "dish-sesame-tart",
      categoryId: "cat-desserts",
      name: "Roasted Black Sesame & Oolong Mille-Cr\xEApe",
      chineseName: "\u9ED1\u829D\u9EBB\u4E4C\u9F99\u5343\u5C42",
      description: "Twenty gossamer cr\xEApes layered with stone-ground black sesame diplomat cream and roasted Tieguanyin caramel.",
      story: "Nutty, bittersweet, and remarkably feather-light.",
      price: 16,
      accentHue: "#383B3A",
      ingredients: ["Black Sesame Paste", "Tieguanyin Oolong", "Cultured Cream", "Organic Flour", "Sea Salt"],
      dietaryTags: ["Vegetarian", "Popular"],
      spiceLevel: 0,
      available: true,
      featured: false,
      prepMinutes: 5,
      servingNote: "Pairs with cold-brewed Dragon Well",
      customizations: [],
      salesCount: 142
    },
    {
      id: "dish-longjing-tea",
      categoryId: "cat-beverages",
      name: "Pre-Qingming West Lake Dragon Well",
      chineseName: "\u660E\u524D\u897F\u6E56\u9F99\u4E95",
      description: "First-flush spring green tea picked before April rains\u2014chestnut aroma, emerald liquor, and velvety sweet finish.",
      story: "Brewed table-side at 78\xB0C using three sequential pours.",
      price: 18,
      accentHue: "#56785D",
      ingredients: ["Spring Longjing Green Tea Leaves", "Filtered Mineral Water"],
      dietaryTags: ["Vegan", "Vegetarian", "Gluten-Free", "Seasonal"],
      spiceLevel: 0,
      available: true,
      featured: false,
      prepMinutes: 5,
      servingNote: "Serves 1\u20132 \xB7 Three infusions included",
      customizations: [
        { name: "Service", required: true, options: [{ label: "Warm Clay Teapot", priceDelta: 0 }, { label: "Chilled Glass Steep", priceDelta: 2 }] }
      ],
      salesCount: 168
    },
    {
      id: "dish-plum-tonic",
      categoryId: "cat-beverages",
      name: "Smoked Sour Plum & Shiso Highball",
      chineseName: "\u70DF\u718F\u9178\u6885\u7D2B\u82CF\u996E",
      description: "House-simmered dark plum elixir brightened with wild hawthorn, red shiso infusion, and sparkling mountain water.",
      story: "Our zero-proof house signature crafted to cut gracefully through rich lacquered dishes.",
      price: 14,
      accentHue: "#6E3A4B",
      ingredients: ["Smoked Black Plum", "Dried Hawthorn", "Red Shiso", "Licorice Root", "Sparkling Water"],
      dietaryTags: ["Vegan", "Vegetarian", "Gluten-Free", "Popular"],
      spiceLevel: 0,
      available: true,
      featured: false,
      prepMinutes: 4,
      servingNote: "Zero-proof botanical tonic",
      customizations: [],
      salesCount: 131
    }
  ];
  const tables = [
    { id: "tbl-1", number: "M1", zone: "Main Room", capacity: 2, status: "available" },
    { id: "tbl-2", number: "M2", zone: "Main Room", capacity: 2, status: "reserved" },
    { id: "tbl-3", number: "M3", zone: "Main Room", capacity: 4, status: "available" },
    { id: "tbl-4", number: "M4", zone: "Main Room", capacity: 4, status: "occupied" },
    { id: "tbl-5", number: "B1", zone: "Bamboo Courtyard", capacity: 4, status: "reserved" },
    { id: "tbl-6", number: "B2", zone: "Bamboo Courtyard", capacity: 6, status: "available" },
    { id: "tbl-7", number: "T1", zone: "Tea Counter", capacity: 2, status: "available" },
    { id: "tbl-8", number: "T2", zone: "Tea Counter", capacity: 2, status: "available" },
    { id: "tbl-9", number: "P1", zone: "Private Salon", capacity: 8, status: "reserved" },
    { id: "tbl-10", number: "P2", zone: "Private Salon", capacity: 12, status: "available" }
  ];
  const coupons = [
    {
      id: "cpn-first",
      code: "SUYAN15",
      description: "15% courtesy on your first online table order",
      discountType: "percent",
      value: 15,
      minOrder: 40,
      active: true,
      usageCount: 38,
      expiresAt: futureDate(90)
    },
    {
      id: "cpn-tea",
      code: "TEAHOUSE12",
      description: "$12 off dinner orders over $85",
      discountType: "fixed",
      value: 12,
      minOrder: 85,
      active: true,
      usageCount: 21,
      expiresAt: futureDate(60)
    },
    {
      id: "cpn-autumn",
      code: "HARVEST20",
      description: "20% seasonal tasting offer on orders above $120",
      discountType: "percent",
      value: 20,
      minOrder: 120,
      active: true,
      usageCount: 14,
      expiresAt: futureDate(30)
    }
  ];
  const banners = [
    {
      id: "bnr-1",
      title: "Evening Tea-Smoked Duck Course \u2014 Complimentary First Steep",
      subtitle: "Use code SUYAN15 for 15% off your first online pickup or delivery order over $40.",
      code: "SUYAN15",
      active: true
    }
  ];
  const users = [
    {
      id: "usr-lin",
      name: "Mei-Ling Zhou",
      email: "meiling.zhou@example.com",
      phone: "+1 (415) 555-0118",
      role: "customer",
      addresses: [
        { id: "addr-1", label: "Residence", street: "1120 Green Street", apartment: "Apt 4B", city: "San Francisco", postalCode: "94109" }
      ],
      favoriteIds: ["dish-tea-duck", "dish-crab-xlb", "dish-longjing-tea"],
      passwordHash: "",
      // Sample customer profile (no login until registered via real signup)
      createdAt: daysAgoIso(42)
    },
    {
      id: "usr-chen",
      name: "Julian Chen",
      email: "julian.chen@example.com",
      phone: "+1 (415) 555-0142",
      role: "customer",
      addresses: [
        { id: "addr-2", label: "Studio", street: "855 Sansome Street", city: "San Francisco", postalCode: "94111" }
      ],
      favoriteIds: ["dish-wagyu-pepper", "dish-crab-rice"],
      passwordHash: "",
      createdAt: daysAgoIso(29)
    },
    {
      id: "usr-claire",
      name: "Claire Bennett",
      email: "claire.bennett@example.com",
      phone: "+1 (415) 555-0177",
      role: "customer",
      addresses: [],
      favoriteIds: ["dish-silk-noodles", "dish-mapo-tofu", "dish-plum-tonic"],
      passwordHash: "",
      createdAt: daysAgoIso(18)
    }
  ];
  const orders = [
    {
      id: "ord-1001",
      orderNumber: "SY-1041",
      userId: "usr-lin",
      customerName: "Mei-Ling Zhou",
      customerEmail: "meiling.zhou@example.com",
      customerPhone: "+1 (415) 555-0118",
      fulfillmentType: "delivery",
      deliveryAddress: "1120 Green Street, Apt 4B, San Francisco, 94109",
      items: [
        { productId: "dish-tea-duck", name: "Jasmine Tea-Smoked Duck", price: 54, quantity: 1, selectedOptions: [{ group: "Portion", label: "Half Duck Breast", priceDelta: 0 }] },
        { productId: "dish-crab-xlb", name: "Golden Crab Roe Xiaolongbao", price: 24, quantity: 2, selectedOptions: [{ group: "Basket Size", label: "Standard (6 pcs)", priceDelta: 0 }] },
        { productId: "dish-longjing-tea", name: "Pre-Qingming West Lake Dragon Well", price: 18, quantity: 1, selectedOptions: [] }
      ],
      subtotal: 120,
      discount: 12,
      couponCode: "TEAHOUSE12",
      deliveryFee: 0,
      tax: 9.32,
      total: 117.32,
      paymentMethod: "card",
      paymentStatus: "paid",
      status: "completed",
      createdAt: daysAgoIso(6, 5),
      updatedAt: daysAgoIso(6, 6)
    },
    {
      id: "ord-1002",
      orderNumber: "SY-1042",
      userId: "usr-chen",
      customerName: "Julian Chen",
      customerEmail: "julian.chen@example.com",
      customerPhone: "+1 (415) 555-0142",
      fulfillmentType: "pickup",
      items: [
        { productId: "dish-wagyu-pepper", name: "Black Pepper & Aged Vinegar A5 Ribeye", price: 68, quantity: 1, selectedOptions: [{ group: "Temperature", label: "Medium Rare", priceDelta: 0 }] },
        { productId: "dish-crab-rice", name: "Wok-Heirloom Crab & Egg White Fried Rice", price: 34, quantity: 1, selectedOptions: [] }
      ],
      subtotal: 102,
      discount: 0,
      deliveryFee: 0,
      tax: 8.8,
      total: 110.8,
      paymentMethod: "apple_pay",
      paymentStatus: "paid",
      status: "completed",
      createdAt: daysAgoIso(5, 7),
      updatedAt: daysAgoIso(5, 8)
    },
    {
      id: "ord-1003",
      orderNumber: "SY-1043",
      userId: "usr-claire",
      customerName: "Claire Bennett",
      customerEmail: "claire.bennett@example.com",
      customerPhone: "+1 (415) 555-0177",
      fulfillmentType: "delivery",
      deliveryAddress: "2400 Filbert Street, San Francisco, 94123",
      items: [
        { productId: "dish-silk-noodles", name: "Sesame & Black Vinegar Silk Noodles", price: 22, quantity: 2, selectedOptions: [{ group: "Spice Level", label: "Mild Warmth", priceDelta: 0 }] },
        { productId: "dish-mapo-tofu", name: "Aged Pixian Mapo Silken Tofu", price: 23, quantity: 1, selectedOptions: [] },
        { productId: "dish-plum-tonic", name: "Smoked Sour Plum & Shiso Highball", price: 14, quantity: 2, selectedOptions: [] }
      ],
      subtotal: 95,
      discount: 0,
      deliveryFee: 0,
      tax: 8.19,
      total: 103.19,
      paymentMethod: "card",
      paymentStatus: "paid",
      status: "completed",
      createdAt: daysAgoIso(4, 1),
      updatedAt: daysAgoIso(4, 2)
    },
    {
      id: "ord-1004",
      orderNumber: "SY-1044",
      customerName: "David Park",
      customerEmail: "david.park@example.com",
      customerPhone: "+1 (415) 555-0133",
      fulfillmentType: "delivery",
      deliveryAddress: "510 Pacific Ave, San Francisco, 94133",
      items: [
        { productId: "dish-beggar-chicken", name: "Lotus-Wrapped Clay-Pot Heritage Chicken", price: 48, quantity: 1, selectedOptions: [] },
        { productId: "dish-braised-shortrib", name: "Dongpo-Style 36-Hour Beef Short Rib", price: 58, quantity: 1, selectedOptions: [] },
        { productId: "dish-osmanthus-jelly", name: "Chilled Osmanthus & White Peach Terrine", price: 15, quantity: 2, selectedOptions: [] }
      ],
      subtotal: 136,
      discount: 20.4,
      couponCode: "SUYAN15",
      deliveryFee: 0,
      tax: 9.97,
      total: 125.57,
      paymentMethod: "card",
      paymentStatus: "paid",
      status: "completed",
      createdAt: daysAgoIso(3, 6),
      updatedAt: daysAgoIso(3, 7)
    },
    {
      id: "ord-1005",
      orderNumber: "SY-1045",
      customerName: "Elena Alvarez",
      customerEmail: "elena.a@example.com",
      customerPhone: "+1 (415) 555-0166",
      fulfillmentType: "pickup",
      items: [
        { productId: "dish-black-cod", name: "Osmanthus Honey & Miso Black Cod", price: 52, quantity: 1, selectedOptions: [] },
        { productId: "dish-truffle-dumplings", name: "Jade Chive & Wild Mushroom Crystal Dumplings", price: 21, quantity: 2, selectedOptions: [] }
      ],
      subtotal: 94,
      discount: 0,
      deliveryFee: 0,
      tax: 8.11,
      total: 102.11,
      paymentMethod: "card",
      paymentStatus: "paid",
      status: "completed",
      createdAt: daysAgoIso(2, 4),
      updatedAt: daysAgoIso(2, 5)
    },
    {
      id: "ord-1006",
      orderNumber: "SY-1046",
      userId: "usr-lin",
      customerName: "Mei-Ling Zhou",
      customerEmail: "meiling.zhou@example.com",
      customerPhone: "+1 (415) 555-0118",
      fulfillmentType: "delivery",
      deliveryAddress: "1120 Green Street, Apt 4B, San Francisco, 94109",
      items: [
        { productId: "dish-tea-duck", name: "Jasmine Tea-Smoked Duck", price: 54, quantity: 1, selectedOptions: [] },
        { productId: "dish-lotus-broth", name: "Clear Lotus & Wild Shrimp Consomm\xE9", price: 26, quantity: 2, selectedOptions: [] },
        { productId: "dish-sesame-tart", name: "Roasted Black Sesame & Oolong Mille-Cr\xEApe", price: 16, quantity: 2, selectedOptions: [] }
      ],
      subtotal: 138,
      discount: 0,
      deliveryFee: 0,
      tax: 11.9,
      total: 149.9,
      paymentMethod: "apple_pay",
      paymentStatus: "paid",
      status: "preparing",
      createdAt: daysAgoIso(1, 6),
      updatedAt: daysAgoIso(0, -1)
    },
    {
      id: "ord-1007",
      orderNumber: "SY-1047",
      userId: "usr-chen",
      customerName: "Julian Chen",
      customerEmail: "julian.chen@example.com",
      customerPhone: "+1 (415) 555-0142",
      fulfillmentType: "pickup",
      items: [
        { productId: "dish-crab-xlb", name: "Golden Crab Roe Xiaolongbao", price: 24, quantity: 2, selectedOptions: [] },
        { productId: "dish-shengjian", name: "Pan-Seared Wagyu Shengjianbao", price: 26, quantity: 1, selectedOptions: [] },
        { productId: "dish-silk-noodles", name: "Sesame & Black Vinegar Silk Noodles", price: 22, quantity: 1, selectedOptions: [] }
      ],
      subtotal: 96,
      discount: 12,
      couponCode: "TEAHOUSE12",
      deliveryFee: 0,
      tax: 7.25,
      total: 91.25,
      paymentMethod: "card",
      paymentStatus: "paid",
      status: "pending",
      createdAt: daysAgoIso(0, -1),
      updatedAt: daysAgoIso(0, -1)
    }
  ];
  const reservations = [
    {
      id: "res-2001",
      confirmationCode: "SYR-8041",
      userId: "usr-lin",
      guestName: "Mei-Ling Zhou",
      guestEmail: "meiling.zhou@example.com",
      guestPhone: "+1 (415) 555-0118",
      date: futureDate(0),
      time: "19:00",
      guests: 4,
      zonePreference: "Bamboo Courtyard",
      tableId: "tbl-5",
      occasion: "Anniversary",
      specialRequests: "Quiet corner overlooking the water courtyard, oolong tea pairing.",
      status: "confirmed",
      createdAt: daysAgoIso(4)
    },
    {
      id: "res-2002",
      confirmationCode: "SYR-8042",
      userId: "usr-chen",
      guestName: "Julian Chen",
      guestEmail: "julian.chen@example.com",
      guestPhone: "+1 (415) 555-0142",
      date: futureDate(0),
      time: "20:30",
      guests: 2,
      zonePreference: "Main Room",
      tableId: "tbl-2",
      occasion: "Evening Tasting",
      status: "confirmed",
      createdAt: daysAgoIso(3)
    },
    {
      id: "res-2003",
      confirmationCode: "SYR-8043",
      guestName: "Hannah Sato",
      guestEmail: "hannah.sato@example.com",
      guestPhone: "+1 (415) 555-0155",
      date: futureDate(1),
      time: "18:30",
      guests: 6,
      zonePreference: "Private Salon",
      tableId: "tbl-9",
      occasion: "Family Dinner",
      specialRequests: "One guest is strictly gluten-free.",
      status: "confirmed",
      createdAt: daysAgoIso(2)
    },
    {
      id: "res-2004",
      confirmationCode: "SYR-8044",
      userId: "usr-claire",
      guestName: "Claire Bennett",
      guestEmail: "claire.bennett@example.com",
      guestPhone: "+1 (415) 555-0177",
      date: futureDate(2),
      time: "12:30",
      guests: 2,
      zonePreference: "Tea Counter",
      tableId: "tbl-7",
      occasion: "Afternoon Tea",
      status: "confirmed",
      createdAt: daysAgoIso(1)
    }
  ];
  return {
    settings,
    categories,
    products,
    tables,
    users,
    orders,
    reservations,
    coupons,
    banners,
    adminCredentialHash: null,
    orderCounter: 1048,
    reservationCounter: 8045
  };
}

// server/defaults.ts
var IMG_HERO2 = "/src/assets/images/hero_suyan_table_1797610723717.jpg";
var IMG_DUMPLINGS2 = "/src/assets/images/dish_soup_dumplings_1797610725174.jpg";
var IMG_DUCK2 = "/src/assets/images/dish_tea_duck_1797610725811.jpg";
var IMG_NOODLES2 = "/src/assets/images/dish_hand_noodles_1797610725799.jpg";
var IMG_INTERIOR = "/src/assets/images/interior_dining_room_1797610726746.jpg";
var IMG_CHEF = "/src/assets/images/chef_portrait_editorial_1797610727004.jpg";
var daysAgoIso2 = (days) => {
  const d = /* @__PURE__ */ new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString();
};
var dateOnlyOffset = (days) => {
  const d = /* @__PURE__ */ new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
};
var ALL_PERMISSIONS = [
  "overview.view",
  "analytics.view",
  "orders.view",
  "orders.manage",
  "kitchen.manage",
  "tables.manage",
  "reservations.manage",
  "menu.manage",
  "inventory.manage",
  "customers.view",
  "marketing.manage",
  "cms.manage",
  "design.manage",
  "finance.manage",
  "settings.manage",
  "users.manage",
  "logs.view",
  "backup.manage"
];
var DEFAULT_ROLE_PERMISSIONS = {
  super_admin: [...ALL_PERMISSIONS],
  restaurant_manager: [
    "overview.view",
    "analytics.view",
    "orders.view",
    "orders.manage",
    "kitchen.manage",
    "tables.manage",
    "reservations.manage",
    "menu.manage",
    "inventory.manage",
    "customers.view",
    "marketing.manage",
    "cms.manage",
    "logs.view"
  ],
  order_manager: [
    "overview.view",
    "orders.view",
    "orders.manage",
    "tables.manage",
    "reservations.manage",
    "customers.view"
  ],
  kitchen_staff: ["overview.view", "orders.view", "kitchen.manage", "inventory.manage"],
  marketing_manager: [
    "overview.view",
    "analytics.view",
    "customers.view",
    "marketing.manage",
    "cms.manage"
  ],
  content_editor: ["overview.view", "cms.manage", "design.manage", "menu.manage"],
  financial_manager: [
    "overview.view",
    "analytics.view",
    "orders.view",
    "finance.manage",
    "logs.view"
  ]
};
var DEFAULT_DESIGN_SYSTEM = {
  displayFont: "Cormorant Garamond",
  bodyFont: "Manrope",
  cardVariant: "elevated",
  cardRadius: 34,
  buttonRadius: 999,
  imageStyle: "mixed",
  decorativeRings: true,
  animationsEnabled: true,
  sectionSpacing: "comfortable",
  shadowIntensity: "subtle",
  activePreset: "Jiangnan Botanical",
  themes: {
    morning: {
      bgCanvas: "#f5f3ee",
      bgSurface: "#ece8df",
      bgElevated: "#fcfbf8",
      inkPrimary: "#182723",
      inkSecondary: "#465852",
      inkMuted: "#687972",
      accentPrimary: "#214e3f",
      accentHover: "#193c30",
      accentOnPrimary: "#f7f5f0",
      accentTint: "#e3eae6",
      borderHairline: "#d9d3c6",
      borderStrong: "#b8b1a2",
      navSolid: "#f5f3ee",
      isDark: false,
      heroTitle: "First light over warm porcelain and delicate steam.",
      heroSubtitle: "Morning dim sum folded to eighteen pleats, pre-Qingming Dragon Well steeped at seventy-eight degrees, and crystal lotus broths drawn slowly through the night.",
      serviceCallout: "Morning Tea & Dim Sum Service begins 10:30 AM Sunday \xB7 11:30 AM Tue\u2013Sat",
      heroOverlayOpacity: 0.38
    },
    afternoon: {
      bgCanvas: "#f4efe6",
      bgSurface: "#e9dfd0",
      bgElevated: "#fdfaf4",
      inkPrimary: "#2d241e",
      inkSecondary: "#5b4b40",
      inkMuted: "#786659",
      accentPrimary: "#a94426",
      accentHover: "#8d361c",
      accentOnPrimary: "#fdfaf4",
      accentTint: "#f2e4dd",
      borderHairline: "#d9cbb9",
      borderStrong: "#baa894",
      navSolid: "#f4efe6",
      isDark: false,
      heroTitle: "Sunlit limestone, toasted sesame, and roaring wok hei.",
      heroSubtitle: "Midday tables gather around glossy hand-pulled wheat ribbons, crisp-bottomed wagyu shengjianbao, and heirloom fried rice perfumed with wild olive leaf.",
      serviceCallout: "Express Courtyard Lunch & Online Pickup active now",
      heroOverlayOpacity: 0.38
    },
    evening: {
      bgCanvas: "#1c1419",
      bgSurface: "#271c22",
      bgElevated: "#2f2229",
      inkPrimary: "#f6ebe0",
      inkSecondary: "#cfbda9",
      inkMuted: "#9f8b7d",
      accentPrimary: "#cf8250",
      accentHover: "#dd9464",
      accentOnPrimary: "#1a1115",
      accentTint: "#36262e",
      borderHairline: "#3f2f37",
      borderStrong: "#5b444f",
      navSolid: "#1c1419",
      isDark: true,
      heroTitle: "Amber dusk settling across lacquered duck and smoked plum.",
      heroSubtitle: "As bamboo shadows lengthen over the courtyard pond, camphor smoke lifts from our forty-eight-hour duck beneath soft alabaster pendants.",
      serviceCallout: "Golden Hour Tasting seating 5:00 PM \u2013 7:30 PM",
      heroOverlayOpacity: 0.42
    },
    night: {
      bgCanvas: "#0b1211",
      bgSurface: "#121d1b",
      bgElevated: "#172523",
      inkPrimary: "#eef1ee",
      inkSecondary: "#aeb9b4",
      inkMuted: "#788882",
      accentPrimary: "#d5b882",
      accentHover: "#e2c99a",
      accentOnPrimary: "#0e1614",
      accentTint: "#1f2e2b",
      borderHairline: "#233431",
      borderStrong: "#384e4a",
      navSolid: "#0b1211",
      isDark: true,
      heroTitle: "Midnight quiet carved from slate, celadon, and aged Shaoxing.",
      heroSubtitle: "An intimate nocturnal dining room for slow-braised short rib, black-pepper Miyazaki ribeye, and ten-year Huadiao wine poured beside misty glass.",
      serviceCallout: "Late Courtyard Supper served until 11:00 PM Friday & Saturday",
      heroOverlayOpacity: 0.46
    }
  }
};
var DEFAULT_CMS_CONFIG = {
  seoDefaultTitle: "S\xF9 Y\xE1n \u7D20\u8A00 \u2014 Contemporary Jiangnan Dining",
  seoDefaultDescription: "Quiet precision, botanical broths, wood-fired lacquered meats, and hand-folded silk dumplings from Suzhou & Hangzhou reimagined through contemporary Chinese architecture.",
  homepageSections: [
    {
      id: "sec-hero",
      type: "hero",
      label: "Hero Showcase",
      eyebrow: "Jiangnan Gastronomy",
      title: "First light over warm porcelain and delicate steam.",
      subtitle: "Hand-folded eighteen-pleat dim sum, jasmine tea-smoked duck, and twelve-hour earthenware broths.",
      ctaLabel: "Reserve a Table",
      ctaTarget: "reserve",
      bgStyle: "canvas",
      layout: "split",
      imageUrl: IMG_HERO2,
      visible: true,
      order: 1
    },
    {
      id: "sec-promo-banner",
      type: "promotional_banner",
      label: "Announcement Strip",
      eyebrow: "Seasonal Courtesy",
      title: "Autumn Tea-Smoked Feast",
      subtitle: "Use code SUYAN15 for 15% off your first online pickup or delivery order over $40.",
      ctaLabel: "Order Online",
      ctaTarget: "menu",
      bgStyle: "accent_tint",
      layout: "centered",
      visible: true,
      order: 2
    },
    {
      id: "sec-categories",
      type: "categories",
      label: "Circular Category Explorer",
      eyebrow: "01. Culinary Chapters",
      title: "Twelve rooms of Jiangnan flavor.",
      subtitle: "Browse seasonal chapters from delicate cold-smoked starters to single-mountain teas.",
      ctaLabel: "Full Menu",
      ctaTarget: "menu",
      bgStyle: "canvas",
      layout: "grid",
      visible: true,
      order: 3
    },
    {
      id: "sec-signatures",
      type: "signature_collection",
      label: "Signature Dishes & Flagship",
      eyebrow: "02. Chef\u2019s Signatures",
      title: "Dishes shaped by smoke, broth, and silk pleats.",
      subtitle: "Hand-selected favorites ordered daily in our courtyard dining room and delivered warm.",
      ctaLabel: "Explore All Dishes",
      ctaTarget: "menu",
      bgStyle: "surface",
      layout: "grid",
      visible: true,
      order: 4
    },
    {
      id: "sec-philosophy",
      type: "chef_intro",
      label: "Radial Culinary Philosophy",
      eyebrow: "03. Culinary Philosophy",
      title: "Four disciplines orbiting one calm table.",
      subtitle: "Clay broth clarification, jasmine smoke curing, eighteen-pleat folding, and 78\xB0C tea pairing.",
      bgStyle: "canvas",
      layout: "radial",
      imageUrl: IMG_CHEF,
      visible: true,
      order: 5
    },
    {
      id: "sec-offers",
      type: "featured_dishes",
      label: "Seasonal Offers & Experiences",
      eyebrow: "04. Seasonal Privileges",
      title: "Curated courting offers & private rooms.",
      subtitle: "From online pickup privileges to acoustic walnut private dining salons.",
      ctaLabel: "Reserve Courtyard",
      ctaTarget: "reserve",
      bgStyle: "surface",
      layout: "grid",
      visible: true,
      order: 6
    },
    {
      id: "sec-testimonials",
      type: "testimonials",
      label: "Guest Voices",
      eyebrow: "05. Guest Voices",
      title: "Notes left beside empty tea cups.",
      subtitle: "Verified reflections from critics, designers, and returning courtyard guests.",
      bgStyle: "canvas",
      layout: "grid",
      visible: true,
      order: 7
    },
    {
      id: "sec-contact",
      type: "contact",
      label: "Visit, Hours & FAQ",
      eyebrow: "06. Visit & Concierge",
      title: "Find quiet in Jackson Square.",
      subtitle: "Hours, address, private salon inquiries, and frequently asked questions.",
      ctaLabel: "Book a Table",
      ctaTarget: "reserve",
      bgStyle: "surface",
      layout: "split",
      visible: true,
      order: 8
    }
  ],
  pages: [
    {
      id: "pg-home",
      slug: "home",
      title: "Home",
      navLabel: "Home",
      metaTitle: "S\xF9 Y\xE1n \u7D20\u8A00 \u2014 Contemporary Jiangnan Dining",
      metaDescription: "Fine Chinese dining, dim sum, tea-smoked duck, and online ordering in Jackson Square, San Francisco.",
      published: true,
      isCustom: false,
      showInNav: true,
      heroTitle: "S\xF9 Y\xE1n Courtyard",
      heroSubtitle: "Managed dynamically via the Homepage Builder.",
      bodyText: "Homepage sections are assembled directly in the Homepage Builder.",
      layout: "editorial",
      updatedAt: daysAgoIso2(1),
      updatedBy: "Super Admin"
    },
    {
      id: "pg-story",
      slug: "story",
      title: "Our Story",
      navLabel: "Our Story",
      metaTitle: "Our Story \u2014 S\xF9 Y\xE1n",
      metaDescription: "Four generations of Jiangnan home cooking and tea-house hospitality in San Francisco.",
      published: true,
      isCustom: false,
      showInNav: true,
      heroTitle: "A quiet conversation between Suzhou tradition and contemporary calm.",
      heroSubtitle: "Founded in Jackson Square, S\xF9 Y\xE1n translates four generations of Jiangnan home cooking and tea-house hospitality into an intimate architectural sanctuary.",
      heroImageUrl: IMG_INTERIOR,
      bodyText: "We cure duck breasts for forty-eight hours, clarify clay broths overnight, and pair every table with pre-Qingming Dragon Well steeped at exact temperatures.",
      layout: "editorial",
      updatedAt: daysAgoIso2(2),
      updatedBy: "Super Admin"
    },
    {
      id: "pg-menu",
      slug: "menu",
      title: "Menu",
      navLabel: "Menu",
      metaTitle: "Seasonal Menu \u2014 S\xF9 Y\xE1n",
      metaDescription: "Explore 24 signature Jiangnan dishes across 12 curated culinary chapters.",
      published: true,
      isCustom: false,
      showInNav: true,
      heroTitle: "Twelve chapters of Jiangnan craft.",
      heroSubtitle: "Filter by culinary chapter, dietary note, or spice level. Customize portions and tea pairings inline.",
      bodyText: "All dishes are prepared fresh daily with seasonal Pacific produce and heritage Chinese pantry ingredients.",
      layout: "centered",
      updatedAt: daysAgoIso2(1),
      updatedBy: "Super Admin"
    },
    {
      id: "pg-reserve",
      slug: "reserve",
      title: "Reservations",
      navLabel: "Reservations",
      metaTitle: "Reserve a Table \u2014 S\xF9 Y\xE1n",
      metaDescription: "Book the Bamboo Courtyard, Main Room, Tea Counter, or Private Salon.",
      published: true,
      isCustom: false,
      showInNav: true,
      heroTitle: "Reserve your quiet hour.",
      heroSubtitle: "Select your preferred date, seating window, and dining room atmosphere.",
      heroImageUrl: IMG_INTERIOR,
      bodyText: "For parties larger than 12 or bespoke banquet tastings, please reach our concierge desk.",
      layout: "split",
      updatedAt: daysAgoIso2(3),
      updatedBy: "Super Admin"
    },
    {
      id: "pg-offers",
      slug: "offers",
      title: "Special Offers",
      navLabel: "Offers",
      metaTitle: "Seasonal Offers & Dining Privileges \u2014 S\xF9 Y\xE1n",
      metaDescription: "Current dining privileges, online order codes, and seasonal tasting menus.",
      published: true,
      isCustom: true,
      showInNav: false,
      heroTitle: "Seasonal privileges & tasting invitations.",
      heroSubtitle: "Enjoy complimentary tea rituals, online pickup savings, and harvest family feasts.",
      heroImageUrl: IMG_DUCK2,
      bodyText: "Present code SUYAN15 for 15% off your first online order above $40, TEAHOUSE12 for $12 off lunch orders above $60, or HARVEST20 for 20% off family feasts above $140.",
      layout: "editorial",
      updatedAt: daysAgoIso2(4),
      updatedBy: "Super Admin"
    },
    {
      id: "pg-gallery",
      slug: "gallery",
      title: "Gallery",
      navLabel: "Gallery",
      metaTitle: "Visual Gallery \u2014 S\xF9 Y\xE1n",
      metaDescription: "Photography of our dishes, plaster dining rooms, and culinary craft.",
      published: true,
      isCustom: true,
      showInNav: false,
      heroTitle: "Light, steam, porcelain, and timber.",
      heroSubtitle: "A quiet archive of rooms, plates, and morning rituals.",
      heroImageUrl: IMG_HERO2,
      bodyText: "Every image reflects seasonal daylight shifting gently through our bamboo courtyard.",
      layout: "centered",
      updatedAt: daysAgoIso2(5),
      updatedBy: "Super Admin"
    },
    {
      id: "pg-contact",
      slug: "contact",
      title: "Contact",
      navLabel: "Contact",
      metaTitle: "Contact & Hours \u2014 S\xF9 Y\xE1n",
      metaDescription: "Visit S\xF9 Y\xE1n in Jackson Square, San Francisco.",
      published: true,
      isCustom: true,
      showInNav: false,
      heroTitle: "Concierge & Private Dining Desk.",
      heroSubtitle: "428 Waverly Courtyard, Jackson Square, San Francisco, CA 94111.",
      bodyText: "Reach our host desk daily for private salons, allergy notes, corporate gifting, and tea tastings.",
      layout: "split",
      updatedAt: daysAgoIso2(5),
      updatedBy: "Super Admin"
    },
    {
      id: "pg-faq",
      slug: "faq",
      title: "FAQ",
      navLabel: "FAQ",
      metaTitle: "Frequently Asked Questions \u2014 S\xF9 Y\xE1n",
      metaDescription: "Dietary accommodations, parking, reservations, and delivery questions.",
      published: true,
      isCustom: true,
      showInNav: false,
      heroTitle: "Guest Guide & Questions.",
      heroSubtitle: "Everything to know before visiting our dining room or ordering directly.",
      bodyText: "We welcome vegan, vegetarian, and gluten-free preferences across our menu. Thermal delivery covers a 6-mile radius with complimentary shipping over $85.",
      layout: "centered",
      updatedAt: daysAgoIso2(6),
      updatedBy: "Super Admin"
    },
    {
      id: "pg-food-details",
      slug: "food-details",
      title: "Food Details Template",
      navLabel: "Dish Details",
      metaTitle: "Dish Details \u2014 S\xF9 Y\xE1n",
      metaDescription: "Detailed story, allergens, pairings, and customization options.",
      published: true,
      isCustom: false,
      showInNav: false,
      heroTitle: "Dish Detail Experience",
      heroSubtitle: "Displays origin notes, dietary tags, spice levels, and add-ons.",
      bodyText: "Individual dishes render inside our circular-first culinary detail modal.",
      layout: "split",
      updatedAt: daysAgoIso2(7),
      updatedBy: "Super Admin"
    }
  ],
  header: {
    logoText: "S\xF9 Y\xE1n",
    chineseName: "\u7D20\u8A00",
    tagline: "Jiangnan Dining",
    ctaLabel: "Reserve",
    ctaTarget: "reserve",
    sticky: true,
    showSearch: true,
    showAtmosphereSelector: true,
    showAccount: true,
    showCart: true,
    showMegaMenu: true,
    navItems: [
      { id: "nav-home", label: "Home", target: "home", kind: "route", visible: true, order: 1 },
      { id: "nav-menu", label: "Menu", target: "menu", kind: "route", visible: true, order: 2 },
      { id: "nav-story", label: "Our Story", target: "story", kind: "route", visible: true, order: 3 },
      { id: "nav-reserve", label: "Reservations", target: "reserve", kind: "route", visible: true, order: 4 },
      { id: "nav-offers", label: "Offers", target: "offers", kind: "page", visible: false, order: 5 }
    ]
  },
  footer: {
    description: "Contemporary Jiangnan & Tea-House Gastronomy in Jackson Square, San Francisco.",
    copyright: "\xA9 2026 S\xF9 Y\xE1n Dining Group. All rights reserved.",
    showNewsletter: true,
    showPaymentIcons: true,
    socialLinks: [
      { label: "Instagram", url: "https://instagram.com" },
      { label: "RedNote", url: "https://xiaohongshu.com" },
      { label: "Journal", url: "#story" }
    ],
    columns: [
      {
        id: "col-explore",
        title: "Explore",
        links: [
          { label: "Home", target: "home" },
          { label: "Seasonal Menu", target: "menu" },
          { label: "Our Story", target: "story" },
          { label: "Reservations", target: "reserve" }
        ]
      },
      {
        id: "col-guest",
        title: "Guest Services",
        links: [
          { label: "Special Offers", target: "page:offers" },
          { label: "Gallery", target: "page:gallery" },
          { label: "Contact & Hours", target: "page:contact" },
          { label: "FAQ", target: "page:faq" }
        ]
      }
    ]
  },
  popup: {
    enabled: false,
    title: "Autumn Tea & Dim Sum Privilege",
    subtitle: "Join our courtyard journal for seasonal tasting invitations and 15% off your first online order.",
    couponCode: "SUYAN15",
    ctaLabel: "Explore Seasonal Menu",
    ctaTarget: "menu",
    delaySeconds: 6,
    imageUrl: IMG_DUMPLINGS2
  },
  testimonials: [
    {
      id: "tst-1",
      quote: "Rarely does a dining room understand restraint this well. The tea-smoked duck arrived beneath camphor smoke just as evening light shifted to amber across the plaster wall.",
      author: "Kenji Takahashi",
      role: "Architecture Critic, Pacific Design Review",
      orderedDish: "Jasmine Tea-Smoked Duck",
      date: "Nov 2026",
      rating: 5,
      visible: true
    },
    {
      id: "tst-2",
      quote: "Eighteen pleats held cleanly until the last drop of crab roe broth. Morning Dragon Well turned an ordinary Sunday lunch into a ritual we now repeat every month.",
      author: "Marguerite Delacroix",
      role: "Managing Editor, Table & Vessel",
      orderedDish: "Golden Crab Roe Xiaolongbao",
      date: "Dec 2026",
      rating: 5,
      visible: true
    },
    {
      id: "tst-3",
      quote: "Our team ordered directly from the kitchen for a late client supper. Every dish arrived steaming, balanced, and unmistakably composed\u2014not a single shortcut anywhere.",
      author: "Samuel Okafor",
      role: "Partner, Northpoint Ventures",
      orderedDish: "Sesame & Black Vinegar Noodles",
      date: "Dec 2026",
      rating: 5,
      visible: true
    }
  ],
  gallery: [
    {
      id: "gal-1",
      src: IMG_INTERIOR,
      caption: "Main Courtyard Room \u2014 Limewash plaster & smoked walnut facing the misty bamboo garden.",
      shape: "leaf",
      visible: true,
      order: 1
    },
    {
      id: "gal-2",
      src: IMG_DUMPLINGS2,
      caption: "Golden Crab Roe Xiaolongbao \u2014 Eighteen-pleat silk wrappers folded to order.",
      shape: "circle",
      visible: true,
      order: 2
    },
    {
      id: "gal-3",
      src: IMG_DUCK2,
      caption: "Jasmine Tea-Smoked Duck \u2014 Camphor wood smoke, charred scallion, and plum reduction.",
      shape: "rounded",
      visible: true,
      order: 3
    },
    {
      id: "gal-4",
      src: IMG_NOODLES2,
      caption: "Hand-Pulled Silk Noodles \u2014 Stone-milled wheat ribbons in aged Zhenjiang black vinegar.",
      shape: "leaf",
      visible: true,
      order: 4
    }
  ],
  chefProfile: {
    name: "Chef Lin Wei-An",
    title: "Executive Chef & Culinary Director",
    experience: "19 Years Craft",
    specialization: "Suzhou Broth Clarification & Tea-Smoke Curing",
    signatureDish: "Jasmine Tea-Smoked Duck",
    bio: "Trained across traditional Suzhou tea houses and contemporary tasting kitchens in Hangzhou and Tokyo, Chef Lin composes every chapter around seasonal stillness, clean extraction, and unhurried hospitality.",
    imageUrl: IMG_CHEF
  },
  mediaLibrary: [
    { id: "med-1", name: "Hero Dining Spread", url: IMG_HERO2, mime: "image/jpeg", uploadedAt: daysAgoIso2(10) },
    { id: "med-2", name: "Crab Roe Xiaolongbao", url: IMG_DUMPLINGS2, mime: "image/jpeg", uploadedAt: daysAgoIso2(10) },
    { id: "med-3", name: "Jasmine Tea-Smoked Duck", url: IMG_DUCK2, mime: "image/jpeg", uploadedAt: daysAgoIso2(10) },
    { id: "med-4", name: "Hand-Pulled Silk Noodles", url: IMG_NOODLES2, mime: "image/jpeg", uploadedAt: daysAgoIso2(10) },
    { id: "med-5", name: "Bamboo Courtyard Room", url: IMG_INTERIOR, mime: "image/jpeg", uploadedAt: daysAgoIso2(10) },
    { id: "med-6", name: "Chef Lin Portrait", url: IMG_CHEF, mime: "image/jpeg", uploadedAt: daysAgoIso2(10) }
  ]
};
var DEFAULT_INGREDIENTS = [
  { id: "ing-duck", name: "Pasture-Raised Sonoma Duck", category: "Poultry", unit: "kg", stockQty: 26, minStock: 8, costPerUnit: 24, supplier: "Liberty Farms", linkedProductIds: ["dish-tea-duck"], lastRestockedAt: daysAgoIso2(2) },
  { id: "ing-crab-roe", name: "Dungeness Crab Roe", category: "Seafood", unit: "kg", stockQty: 4.5, minStock: 5, costPerUnit: 68, supplier: "Half Moon Bay Catch", linkedProductIds: ["dish-crab-xlb"], lastRestockedAt: daysAgoIso2(4) },
  { id: "ing-jasmine-tea", name: "Fuzhou Jasmine Pearl Leaves", category: "Tea", unit: "kg", stockQty: 6.2, minStock: 2, costPerUnit: 54, supplier: "Wuyi Leaf Co.", linkedProductIds: ["dish-tea-duck", "dish-dragon-well"], lastRestockedAt: daysAgoIso2(6) },
  { id: "ing-flour", name: "Stone-Milled Heirloom Wheat", category: "Pantry", unit: "kg", stockQty: 48, minStock: 12, costPerUnit: 4.5, supplier: "Central Milling", linkedProductIds: ["dish-crab-xlb", "dish-sesame-noodles"], lastRestockedAt: daysAgoIso2(3) },
  { id: "ing-vinegar", name: "Aged Zhenjiang Black Vinegar", category: "Pantry", unit: "L", stockQty: 14, minStock: 4, costPerUnit: 11, supplier: "Jiangnan Cellars", linkedProductIds: ["dish-sesame-noodles"], lastRestockedAt: daysAgoIso2(5) },
  { id: "ing-wagyu", name: "Miyazaki A5 Strip Loin", category: "Beef", unit: "kg", stockQty: 3.2, minStock: 4, costPerUnit: 142, supplier: "Pacific Prime Imports", linkedProductIds: ["dish-wagyu-shengjian"], lastRestockedAt: daysAgoIso2(3) },
  { id: "ing-dragon-well", name: "Pre-Qingming Longjing Tea", category: "Tea", unit: "kg", stockQty: 2.8, minStock: 1.5, costPerUnit: 118, supplier: "West Lake Guild", linkedProductIds: ["dish-dragon-well"], lastRestockedAt: daysAgoIso2(7) },
  { id: "ing-morels", name: "Wild Yunnan Morel Mushrooms", category: "Produce", unit: "kg", stockQty: 3.6, minStock: 2, costPerUnit: 76, supplier: "Far West Fungi", linkedProductIds: ["dish-morel-soup"], lastRestockedAt: daysAgoIso2(2) },
  { id: "ing-lotus", name: "Winter Lotus Root", category: "Produce", unit: "kg", stockQty: 19, minStock: 6, costPerUnit: 6.5, supplier: "Delta Organics", linkedProductIds: ["dish-lotus-tart"], lastRestockedAt: daysAgoIso2(1) },
  { id: "ing-sesame", name: "Toasted Black Sesame Paste", category: "Pantry", unit: "kg", stockQty: 9.5, minStock: 3, costPerUnit: 16, supplier: "Golden Mill", linkedProductIds: ["dish-sesame-noodles"], lastRestockedAt: daysAgoIso2(4) }
];
var DEFAULT_PURCHASES = [
  { id: "pur-1", ingredientId: "ing-duck", ingredientName: "Pasture-Raised Sonoma Duck", quantity: 20, totalCost: 480, supplier: "Liberty Farms", recordedBy: "Super Admin", createdAt: daysAgoIso2(2) },
  { id: "pur-2", ingredientId: "ing-morels", ingredientName: "Wild Yunnan Morel Mushrooms", quantity: 4, totalCost: 304, supplier: "Far West Fungi", recordedBy: "Super Admin", createdAt: daysAgoIso2(2) },
  { id: "pur-3", ingredientId: "ing-flour", ingredientName: "Stone-Milled Heirloom Wheat", quantity: 30, totalCost: 135, supplier: "Central Milling", recordedBy: "Super Admin", createdAt: daysAgoIso2(3) }
];
var DEFAULT_EXPENSES = [
  { id: "exp-1", title: "Monthly Dining Room Lease", category: "Rent & Utilities", amount: 4200, date: dateOnlyOffset(-12), vendor: "Waverly Courtyard Holdings", notes: "Jackson Square ground floor", recordedBy: "Super Admin", createdAt: daysAgoIso2(12) },
  { id: "exp-2", title: "Kitchen & Service Payroll", category: "Payroll", amount: 6850, date: dateOnlyOffset(-9), vendor: "Internal Payroll", notes: "Bi-weekly front & back of house", recordedBy: "Super Admin", createdAt: daysAgoIso2(9) },
  { id: "exp-3", title: "Liberty Farms Duck & Poultry", category: "Ingredients", amount: 740, date: dateOnlyOffset(-6), vendor: "Liberty Farms", recordedBy: "Super Admin", createdAt: daysAgoIso2(6) },
  { id: "exp-4", title: "West Lake & Wuyi Tea Allocation", category: "Tea & Wine", amount: 520, date: dateOnlyOffset(-5), vendor: "Wuyi Leaf Co.", recordedBy: "Super Admin", createdAt: daysAgoIso2(5) },
  { id: "exp-5", title: "Thermal Porcelain Takeaway Boxes", category: "Packaging", amount: 310, date: dateOnlyOffset(-3), vendor: "VesselPack Studio", recordedBy: "Super Admin", createdAt: daysAgoIso2(3) },
  { id: "exp-6", title: "Autumn Photography & Editorial Print", category: "Marketing", amount: 480, date: dateOnlyOffset(-2), vendor: "Studio Nine Press", recordedBy: "Super Admin", createdAt: daysAgoIso2(2) }
];
var DEFAULT_REVIEWS = [
  { id: "rev-1", productId: "dish-tea-duck", dishName: "Jasmine Tea-Smoked Duck", customerName: "Kenji Takahashi", rating: 5, comment: "Crisp lacquer, nuanced camphor smoke, unforgettable balance.", status: "published", createdAt: daysAgoIso2(1) },
  { id: "rev-2", productId: "dish-crab-xlb", dishName: "Golden Crab Roe Xiaolongbao", customerName: "Marguerite Delacroix", rating: 5, comment: "Delicate wrappers with generous golden roe broth.", status: "published", createdAt: daysAgoIso2(2) },
  { id: "rev-3", productId: "dish-sesame-noodles", dishName: "Sesame & Black Vinegar Noodles", customerName: "Samuel Okafor", rating: 5, comment: "Arrived steaming and aromatic, remarkable texture.", status: "published", createdAt: daysAgoIso2(3) },
  { id: "rev-4", productId: "dish-wagyu-shengjian", dishName: "Crisp Wagyu Shengjianbao", customerName: "Elena Vance", rating: 4, comment: "Rich sear and juicy center; loved the black vinegar pairing.", status: "pending", createdAt: daysAgoIso2(0) }
];
var DEFAULT_SUBSCRIBERS = [
  { id: "sub-1", email: "linnea.hart@example.com", name: "Linnea Hart", segment: "VIP Guests", active: true, subscribedAt: daysAgoIso2(18) },
  { id: "sub-2", email: "marcus.chen@example.com", name: "Marcus Chen", segment: "Tea Collectors", active: true, subscribedAt: daysAgoIso2(12) },
  { id: "sub-3", email: "sophie.lau@example.com", name: "Sophie Lau", segment: "Courtyard Diners", active: true, subscribedAt: daysAgoIso2(6) }
];
var DEFAULT_CAMPAIGNS = [
  {
    id: "cmp-1",
    name: "Autumn Tea-Smoked Feast",
    channel: "Homepage",
    status: "active",
    couponCode: "SUYAN15",
    audience: "First-time online guests",
    startDate: dateOnlyOffset(-14),
    endDate: dateOnlyOffset(30),
    budget: 350,
    impressions: 0,
    clicks: 0,
    conversions: 0,
    createdAt: daysAgoIso2(14)
  },
  {
    id: "cmp-2",
    name: "Midday Tea-House Lunch",
    channel: "Newsletter",
    status: "active",
    couponCode: "TEAHOUSE12",
    audience: "Courtyard Diners",
    startDate: dateOnlyOffset(-7),
    endDate: dateOnlyOffset(21),
    budget: 220,
    impressions: 0,
    clicks: 0,
    conversions: 0,
    createdAt: daysAgoIso2(7)
  }
];
var DEFAULT_DASHBOARD_WIDGETS = [
  { id: "revenue_overview", title: "Gross Revenue", size: "sm", visible: true, order: 1 },
  { id: "today_orders", title: "Orders Volume", size: "sm", visible: true, order: 2 },
  { id: "pending_orders", title: "Active Kitchen Queue", size: "sm", visible: true, order: 3 },
  { id: "active_reservations", title: "Active Reservations", size: "sm", visible: true, order: 4 },
  { id: "sales_chart", title: "Revenue & Expense Trend", size: "lg", visible: true, order: 5 },
  { id: "order_status", title: "Order Status Distribution", size: "md", visible: true, order: 6 },
  { id: "popular_dishes", title: "Best-Selling Dishes", size: "md", visible: true, order: 7 },
  { id: "recent_transactions", title: "Recent Transactions", size: "lg", visible: true, order: 8 },
  { id: "low_stock", title: "Low-Stock Inventory Alerts", size: "md", visible: true, order: 9 },
  { id: "recent_reviews", title: "Recent Guest Reviews", size: "md", visible: true, order: 10 },
  { id: "customer_activity", title: "Customer Snapshot", size: "md", visible: false, order: 11 },
  { id: "business_performance", title: "Profit & Margin Summary", size: "lg", visible: false, order: 12 }
];
var DEFAULT_NOTIFICATION_PREFS = {
  newOrders: true,
  cancelledOrders: true,
  newReservations: true,
  lowInventory: true,
  reviews: true,
  refunds: true
};
var DEFAULT_NOTIFICATIONS = [
  {
    id: "ntf-1",
    type: "inventory",
    title: "Low stock: Dungeness Crab Roe",
    message: "4.5 kg remaining (below 5 kg threshold).",
    read: false,
    createdAt: daysAgoIso2(0),
    linkTab: "inventory"
  },
  {
    id: "ntf-2",
    type: "inventory",
    title: "Low stock: Miyazaki A5 Strip Loin",
    message: "3.2 kg remaining (below 4 kg threshold).",
    read: false,
    createdAt: daysAgoIso2(0),
    linkTab: "inventory"
  },
  {
    id: "ntf-3",
    type: "review",
    title: "New review awaiting moderation",
    message: "Elena Vance rated Crisp Wagyu Shengjianbao 4/5.",
    read: false,
    createdAt: daysAgoIso2(0),
    linkTab: "reviews"
  }
];
var DEFAULT_AUDIT_LOGS = [
  {
    id: "log-1",
    actorEmail: "system@suyandining.com",
    actorRole: "super_admin",
    action: "BOOTSTRAP",
    resource: "CMS & Design",
    detail: "Initialized S\xF9 Y\xE1n dynamic CMS, 4 time-based themes, and operations schema.",
    createdAt: daysAgoIso2(1)
  }
];

// server/store.ts
var IS_VERCEL = Boolean(process.env.VERCEL || process.env.VERCEL_ENV);
var SEED_STORE_PATH = path.resolve(process.cwd(), "data", "store.json");
var DATA_DIR = IS_VERCEL ? path.join(os.tmpdir(), "suyan-data") : path.resolve(process.cwd(), "data");
var UPLOADS_DIR = path.join(DATA_DIR, "uploads");
var STORE_PATH = path.join(DATA_DIR, "store.json");
var memoryStore = null;
function clone(val) {
  return JSON.parse(JSON.stringify(val));
}
function ensureDirs() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
}
function hydrateStoreDefaults(store) {
  let dirty = false;
  if (!store.adminStaff) {
    store.adminStaff = [];
    dirty = true;
  }
  if (!store.rolePermissions) {
    store.rolePermissions = clone(DEFAULT_ROLE_PERMISSIONS);
    dirty = true;
  }
  if (!store.ingredients) {
    store.ingredients = clone(DEFAULT_INGREDIENTS);
    dirty = true;
  }
  if (!store.purchases) {
    store.purchases = clone(DEFAULT_PURCHASES);
    dirty = true;
  }
  if (!store.expenses) {
    store.expenses = clone(DEFAULT_EXPENSES);
    dirty = true;
  }
  if (!store.reviews) {
    store.reviews = clone(DEFAULT_REVIEWS);
    dirty = true;
  }
  if (!store.subscribers) {
    store.subscribers = clone(DEFAULT_SUBSCRIBERS);
    dirty = true;
  }
  if (!store.campaigns) {
    store.campaigns = clone(DEFAULT_CAMPAIGNS);
    dirty = true;
  }
  if (!store.cmsPublished) {
    store.cmsPublished = clone(DEFAULT_CMS_CONFIG);
    dirty = true;
  }
  if (!store.cmsDraft) {
    store.cmsDraft = clone(store.cmsPublished);
    dirty = true;
  }
  if (!store.designPublished) {
    store.designPublished = clone(DEFAULT_DESIGN_SYSTEM);
    dirty = true;
  }
  if (!store.designDraft) {
    store.designDraft = clone(store.designPublished);
    dirty = true;
  }
  if (!store.cmsVersions) {
    store.cmsVersions = [];
    dirty = true;
  }
  if (!store.cmsVersionCounter) {
    store.cmsVersionCounter = 1;
    dirty = true;
  }
  if (!store.notifications) {
    store.notifications = clone(DEFAULT_NOTIFICATIONS);
    dirty = true;
  }
  if (!store.notificationPrefs) {
    store.notificationPrefs = clone(DEFAULT_NOTIFICATION_PREFS);
    dirty = true;
  }
  if (!store.auditLogs) {
    store.auditLogs = clone(DEFAULT_AUDIT_LOGS);
    dirty = true;
  }
  if (!store.dashboardWidgets) {
    store.dashboardWidgets = clone(DEFAULT_DASHBOARD_WIDGETS);
    dirty = true;
  }
  for (const p of store.products) {
    if (p.costPrice === void 0) {
      p.costPrice = Number((p.price * 0.34).toFixed(2));
      dirty = true;
    }
  }
  if (store.settings.autoStockAvailability === void 0) {
    store.settings.autoStockAvailability = true;
    dirty = true;
  }
  if (store.settings.loyaltyPointsPerDollar === void 0) {
    store.settings.loyaltyPointsPerDollar = 2;
    dirty = true;
  }
  if (!store.settings.paymentMethods) {
    store.settings.paymentMethods = { card: true, applePay: true, payAtPickup: true };
    dirty = true;
  }
  return dirty;
}
function getStore() {
  if (memoryStore) return memoryStore;
  const sourcePath = fs.existsSync(STORE_PATH) ? STORE_PATH : IS_VERCEL && fs.existsSync(SEED_STORE_PATH) ? SEED_STORE_PATH : null;
  if (sourcePath) {
    try {
      const raw = fs.readFileSync(sourcePath, "utf-8");
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.products) && parsed.settings) {
        const migrated = hydrateStoreDefaults(parsed);
        memoryStore = parsed;
        if (migrated || sourcePath !== STORE_PATH) saveStore(memoryStore);
        return memoryStore;
      }
    } catch {
    }
  }
  memoryStore = createInitialStore();
  hydrateStoreDefaults(memoryStore);
  saveStore(memoryStore);
  return memoryStore;
}
function saveStore(store) {
  memoryStore = store;
  try {
    ensureDirs();
    const tmpPath = `${STORE_PATH}.${process.pid}.${Date.now()}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(store, null, 2), "utf-8");
    fs.renameSync(tmpPath, STORE_PATH);
  } catch (err) {
    console.error("Failed to persist store.json:", err);
  }
}

// server/enterpriseRoutes.ts
import crypto from "node:crypto";
import { z } from "zod";
function clone2(val) {
  return JSON.parse(JSON.stringify(val));
}
function getPermissionsForRole(role = "super_admin") {
  const store = getStore();
  const matrix = store.rolePermissions || DEFAULT_ROLE_PERMISSIONS;
  return matrix[role] || DEFAULT_ROLE_PERMISSIONS.super_admin;
}
function hasPermission(req, perm) {
  const role = req.auth?.adminRole || "super_admin";
  if (role === "super_admin") return true;
  return getPermissionsForRole(role).includes(perm);
}
function pushAuditLog(req, action, resource, detail) {
  const store = getStore();
  if (!store.auditLogs) store.auditLogs = [];
  const entry = {
    id: `log-${crypto.randomUUID().slice(0, 8)}`,
    actorEmail: req?.auth?.email || "system@suyandining.com",
    actorRole: req?.auth?.adminRole || "super_admin",
    action,
    resource,
    detail: detail.slice(0, 260),
    createdAt: (/* @__PURE__ */ new Date()).toISOString()
  };
  store.auditLogs.unshift(entry);
  if (store.auditLogs.length > 300) {
    store.auditLogs = store.auditLogs.slice(0, 300);
  }
}
function pushNotification(type, title, message, linkTab) {
  const store = getStore();
  if (!store.notifications) store.notifications = [];
  const prefs = store.notificationPrefs;
  if (prefs) {
    if (type === "order" && !prefs.newOrders) return;
    if (type === "reservation" && !prefs.newReservations) return;
    if (type === "inventory" && !prefs.lowInventory) return;
    if (type === "review" && !prefs.reviews) return;
    if (type === "refund" && !prefs.refunds) return;
  }
  store.notifications.unshift({
    id: `ntf-${crypto.randomUUID().slice(0, 8)}`,
    type,
    title: title.slice(0, 120),
    message: message.slice(0, 240),
    read: false,
    createdAt: (/* @__PURE__ */ new Date()).toISOString(),
    linkTab
  });
  if (store.notifications.length > 100) {
    store.notifications = store.notifications.slice(0, 100);
  }
}
function syncIngredientAvailability(ingredient) {
  const store = getStore();
  if (!store.settings.autoStockAvailability) return;
  const allIngredients = store.ingredients || [];
  for (const pid of ingredient.linkedProductIds) {
    const product = store.products.find((p) => p.id === pid);
    if (!product) continue;
    const related = allIngredients.filter((ing) => ing.linkedProductIds.includes(pid));
    const anyDepleted = related.some((ing) => ing.stockQty <= 0);
    if (anyDepleted && product.available) {
      product.available = false;
      pushNotification(
        "inventory",
        `Dish paused: ${product.name}`,
        `Automatically marked unavailable because ${ingredient.name} is out of stock.`,
        "menu"
      );
    } else if (!anyDepleted && !product.available && ingredient.stockQty > 0) {
      product.available = true;
    }
  }
}
function parseRangeDates(range, fromParam, toParam) {
  const now = /* @__PURE__ */ new Date();
  const end = new Date(now);
  end.setHours(23, 59, 59, 999);
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  if (range === "custom" && fromParam && toParam) {
    const f = new Date(fromParam);
    const t = new Date(toParam);
    if (!Number.isNaN(f.getTime()) && !Number.isNaN(t.getTime())) {
      f.setHours(0, 0, 0, 0);
      t.setHours(23, 59, 59, 999);
      return { from: f, to: t };
    }
  }
  switch (range) {
    case "today":
      return { from: start, to: end };
    case "yesterday": {
      start.setDate(start.getDate() - 1);
      const yEnd = new Date(start);
      yEnd.setHours(23, 59, 59, 999);
      return { from: start, to: yEnd };
    }
    case "7d":
      start.setDate(start.getDate() - 6);
      return { from: start, to: end };
    case "90d":
      start.setDate(start.getDate() - 89);
      return { from: start, to: end };
    case "year":
      start.setMonth(0, 1);
      return { from: start, to: end };
    case "30d":
    default:
      start.setDate(start.getDate() - 29);
      return { from: start, to: end };
  }
}
function buildAnalytics(range, fromParam, toParam) {
  const store = getStore();
  const { from, to } = parseRangeDates(range, fromParam, toParam);
  const fromMs = from.getTime();
  const toMs = to.getTime();
  const ordersInRange = store.orders.filter((o) => {
    const t = new Date(o.createdAt).getTime();
    return t >= fromMs && t <= toMs;
  });
  const validOrders = ordersInRange.filter((o) => o.status !== "cancelled");
  const cancelledOrders = ordersInRange.filter((o) => o.status === "cancelled");
  const refundedOrders = ordersInRange.filter((o) => o.paymentStatus === "refunded");
  const grossRevenue = Number(validOrders.reduce((s, o) => s + o.subtotal + o.deliveryFee + o.tax, 0).toFixed(2));
  const discounts = Number(validOrders.reduce((s, o) => s + o.discount, 0).toFixed(2));
  const refunds = Number(refundedOrders.reduce((s, o) => s + o.total, 0).toFixed(2));
  const taxes = Number(validOrders.reduce((s, o) => s + o.tax, 0).toFixed(2));
  const deliveryRevenue = Number(validOrders.reduce((s, o) => s + o.deliveryFee, 0).toFixed(2));
  const netRevenue = Number(Math.max(0, validOrders.reduce((s, o) => s + o.total, 0) - refunds).toFixed(2));
  const expensesInRange = (store.expenses || []).filter((e) => {
    const t = new Date(e.date).getTime();
    return t >= fromMs && t <= toMs;
  });
  const totalExpenses = Number(expensesInRange.reduce((s, e) => s + e.amount, 0).toFixed(2));
  let estimatedCogs = 0;
  let allHaveCost = validOrders.length > 0;
  for (const o of validOrders) {
    for (const item of o.items) {
      const prod = store.products.find((p) => p.id === item.productId);
      if (prod && typeof prod.costPrice === "number") {
        estimatedCogs += prod.costPrice * item.quantity;
      } else {
        allHaveCost = false;
      }
    }
  }
  estimatedCogs = Number(estimatedCogs.toFixed(2));
  const estimatedProfit = Number((netRevenue - totalExpenses - estimatedCogs).toFixed(2));
  const dayBuckets = /* @__PURE__ */ new Map();
  for (const o of validOrders) {
    const key = o.createdAt.slice(0, 10);
    const cur = dayBuckets.get(key) || { revenue: 0, expenses: 0, orders: 0 };
    cur.revenue += o.total;
    cur.orders += 1;
    dayBuckets.set(key, cur);
  }
  for (const e of expensesInRange) {
    const key = e.date.slice(0, 10);
    const cur = dayBuckets.get(key) || { revenue: 0, expenses: 0, orders: 0 };
    cur.expenses += e.amount;
    dayBuckets.set(key, cur);
  }
  const revenueSeries = [...dayBuckets.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([date, val]) => ({
    date: date.slice(5),
    revenue: Number(val.revenue.toFixed(2)),
    expenses: Number(val.expenses.toFixed(2)),
    profit: Number((val.revenue - val.expenses).toFixed(2)),
    orders: val.orders
  }));
  const monthBuckets = /* @__PURE__ */ new Map();
  for (const o of store.orders.filter((x) => x.status !== "cancelled")) {
    const m = o.createdAt.slice(0, 7);
    const cur = monthBuckets.get(m) || { revenue: 0, expenses: 0, orders: 0 };
    cur.revenue += o.total;
    cur.orders += 1;
    monthBuckets.set(m, cur);
  }
  for (const e of store.expenses || []) {
    const m = e.date.slice(0, 7);
    const cur = monthBuckets.get(m) || { revenue: 0, expenses: 0, orders: 0 };
    cur.expenses += e.amount;
    monthBuckets.set(m, cur);
  }
  const monthlySeries = [...monthBuckets.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([month, v]) => ({
    month,
    revenue: Number(v.revenue.toFixed(2)),
    expenses: Number(v.expenses.toFixed(2)),
    orders: v.orders
  }));
  const payMap = /* @__PURE__ */ new Map();
  for (const o of validOrders) {
    const label = o.paymentMethod === "apple_pay" ? "Apple Pay" : o.paymentMethod === "pay_at_pickup" ? "Pay at Pickup" : "Card";
    const cur = payMap.get(label) || { amount: 0, count: 0 };
    cur.amount += o.total;
    cur.count += 1;
    payMap.set(label, cur);
  }
  const paymentBreakdown = [...payMap.entries()].map(([method, v]) => ({
    method,
    amount: Number(v.amount.toFixed(2)),
    count: v.count
  }));
  const statusMap = /* @__PURE__ */ new Map();
  for (const o of ordersInRange) {
    statusMap.set(o.status, (statusMap.get(o.status) || 0) + 1);
  }
  const orderStatusBreakdown = [...statusMap.entries()].map(([status, count]) => ({ status, count }));
  const fulfillMap = /* @__PURE__ */ new Map();
  for (const o of validOrders) {
    const label = o.fulfillmentType === "delivery" ? "Delivery" : "Pickup";
    const cur = fulfillMap.get(label) || { count: 0, revenue: 0 };
    cur.count += 1;
    cur.revenue += o.total;
    fulfillMap.set(label, cur);
  }
  const fulfillmentBreakdown = [...fulfillMap.entries()].map(([type, v]) => ({
    type,
    count: v.count,
    revenue: Number(v.revenue.toFixed(2))
  }));
  const hourMap = /* @__PURE__ */ new Map();
  const weekdayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const weekdayMap = new Map(
    weekdayNames.map((d) => [d, { orders: 0, revenue: 0 }])
  );
  for (const o of validOrders) {
    const dt = new Date(o.createdAt);
    const hr = dt.getHours();
    const curH = hourMap.get(hr) || { orders: 0, revenue: 0 };
    curH.orders += 1;
    curH.revenue += o.total;
    hourMap.set(hr, curH);
    const wd = weekdayNames[dt.getDay()];
    const curW = weekdayMap.get(wd);
    curW.orders += 1;
    curW.revenue += o.total;
  }
  const peakHours = [...hourMap.entries()].sort(([a], [b]) => a - b).map(([hr, v]) => ({
    hour: `${String(hr).padStart(2, "0")}:00`,
    orders: v.orders,
    revenue: Number(v.revenue.toFixed(2))
  }));
  const weekdaySeries = weekdayNames.map((day) => ({
    day,
    orders: weekdayMap.get(day)?.orders || 0,
    revenue: Number((weekdayMap.get(day)?.revenue || 0).toFixed(2))
  }));
  const catMap = /* @__PURE__ */ new Map();
  const prodMap = /* @__PURE__ */ new Map();
  const pairMap = /* @__PURE__ */ new Map();
  for (const o of validOrders) {
    const uniqueNames = [...new Set(o.items.map((i) => i.name))].sort();
    for (let i = 0; i < uniqueNames.length; i++) {
      for (let j = i + 1; j < uniqueNames.length; j++) {
        const key = `${uniqueNames[i]} + ${uniqueNames[j]}`;
        pairMap.set(key, (pairMap.get(key) || 0) + 1);
      }
    }
    for (const item of o.items) {
      const prod = store.products.find((p) => p.id === item.productId);
      const cat = store.categories.find((c) => c.id === prod?.categoryId);
      const catName = cat ? cat.name : "Other";
      const cCur = catMap.get(catName) || { revenue: 0, units: 0 };
      cCur.revenue += item.price * item.quantity;
      cCur.units += item.quantity;
      catMap.set(catName, cCur);
      const pCur = prodMap.get(item.productId) || {
        id: item.productId,
        name: item.name,
        chineseName: prod?.chineseName || "",
        units: 0,
        revenue: 0,
        cost: 0,
        hasCost: typeof prod?.costPrice === "number"
      };
      pCur.units += item.quantity;
      pCur.revenue += item.price * item.quantity;
      if (typeof prod?.costPrice === "number") {
        pCur.cost += prod.costPrice * item.quantity;
      }
      prodMap.set(item.productId, pCur);
    }
  }
  const categoryPerformance = [...catMap.entries()].map(([category, v]) => ({ category, revenue: Number(v.revenue.toFixed(2)), units: v.units })).sort((a, b) => b.revenue - a.revenue);
  const productRanking = [...prodMap.values()].map((p) => ({
    id: p.id,
    name: p.name,
    chineseName: p.chineseName,
    units: p.units,
    revenue: Number(p.revenue.toFixed(2)),
    cost: Number(p.cost.toFixed(2)),
    marginPct: p.hasCost && p.revenue > 0 ? Number(((p.revenue - p.cost) / p.revenue * 100).toFixed(1)) : null
  })).sort((a, b) => b.revenue - a.revenue);
  const popularCombos = [...pairMap.entries()].map(([pair, count]) => ({ pair, count })).sort((a, b) => b.count - a.count).slice(0, 6);
  const custOrdersByEmail = /* @__PURE__ */ new Map();
  for (const u of store.users) {
    custOrdersByEmail.set(u.email.toLowerCase(), { id: u.id, name: u.name, email: u.email, orders: 0, spent: 0 });
  }
  for (const o of store.orders.filter((x) => x.status !== "cancelled")) {
    const key = o.customerEmail.toLowerCase();
    const cur = custOrdersByEmail.get(key) || {
      id: o.userId || key,
      name: o.customerName,
      email: o.customerEmail,
      orders: 0,
      spent: 0
    };
    cur.orders += 1;
    cur.spent += o.total;
    custOrdersByEmail.set(key, cur);
  }
  const allCustomers = [...custOrdersByEmail.values()];
  const totalCustomers = allCustomers.length;
  const returningCustomers = allCustomers.filter((c) => c.orders > 1).length;
  const newCustomers = allCustomers.filter((c) => c.orders <= 1).length;
  const repeatRatePct = totalCustomers > 0 ? Number((returningCustomers / totalCustomers * 100).toFixed(1)) : 0;
  const avgCustomerSpend = totalCustomers > 0 ? Number((allCustomers.reduce((s, c) => s + c.spent, 0) / totalCustomers).toFixed(2)) : 0;
  const topCustomers = allCustomers.sort((a, b) => b.spent - a.spent).slice(0, 8).map((c) => ({
    ...c,
    spent: Number(c.spent.toFixed(2)),
    segment: c.spent >= 250 ? "VIP" : c.orders > 1 ? "Returning" : "New"
  }));
  const expMap = /* @__PURE__ */ new Map();
  for (const e of expensesInRange) {
    expMap.set(e.category, (expMap.get(e.category) || 0) + e.amount);
  }
  const expenseBreakdown = [...expMap.entries()].map(([category, amount]) => ({ category, amount: Number(amount.toFixed(2)) })).sort((a, b) => b.amount - a.amount);
  const totalSeats = store.tables.reduce((s, t) => s + t.capacity, 0) || 1;
  const busySeats = store.tables.filter((t) => t.status !== "available").reduce((s, t) => s + t.capacity, 0);
  const tableUtilizationPct = Number((busySeats / totalSeats * 100).toFixed(1));
  const reservedGuests = store.reservations.filter((r) => r.status === "confirmed" || r.status === "seated").reduce((s, r) => s + r.guests, 0);
  const reservationOccupancyPct = Number(Math.min(100, reservedGuests / totalSeats * 100).toFixed(1));
  const cancellationRatePct = ordersInRange.length > 0 ? Number((cancelledOrders.length / ordersInRange.length * 100).toFixed(1)) : 0;
  const prepMins = [];
  for (const o of validOrders) {
    for (const item of o.items) {
      const p = store.products.find((pr) => pr.id === item.productId);
      if (p) prepMins.push(p.prepMinutes);
    }
  }
  const avgPrepMinutes = prepMins.length > 0 ? Number((prepMins.reduce((s, m) => s + m, 0) / prepMins.length).toFixed(0)) : 16;
  return {
    range,
    fromDate: from.toISOString().slice(0, 10),
    toDate: to.toISOString().slice(0, 10),
    summary: {
      grossRevenue,
      netRevenue,
      discounts,
      refunds,
      taxes,
      deliveryRevenue,
      expenses: totalExpenses,
      estimatedCogs,
      estimatedProfit,
      hasCompleteCostData: allHaveCost,
      totalOrders: ordersInRange.length,
      completedOrders: ordersInRange.filter((o) => o.status === "completed").length,
      cancelledOrders: cancelledOrders.length,
      averageOrderValue: validOrders.length > 0 ? Number((validOrders.reduce((s, o) => s + o.total, 0) / validOrders.length).toFixed(2)) : 0,
      avgPrepMinutes,
      tableUtilizationPct,
      reservationOccupancyPct,
      cancellationRatePct,
      totalCustomers,
      newCustomers,
      returningCustomers,
      repeatRatePct,
      avgCustomerSpend
    },
    revenueSeries,
    monthlySeries,
    paymentBreakdown,
    orderStatusBreakdown,
    fulfillmentBreakdown,
    peakHours,
    weekdaySeries,
    categoryPerformance,
    productRanking,
    popularCombos,
    topCustomers,
    expenseBreakdown
  };
}
function registerEnterpriseRoutes(app2, deps) {
  const { requireAdmin: requireAdmin2, hashPassword: hashPassword2, escapeCsvCell: escapeCsvCell2 } = deps;
  const requirePerm = (perm) => (req, res, next) => {
    requireAdmin2(req, res, () => {
      if (!hasPermission(req, perm)) {
        return res.status(403).json({ error: `Permission "${perm}" is required for this action.` });
      }
      next();
    });
  };
  app2.post("/api/newsletter/subscribe", (req, res) => {
    const schema = z.object({
      email: z.string().trim().email().max(150),
      name: z.string().trim().max(100).optional()
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Please provide a valid email address." });
    const store = getStore();
    if (!store.subscribers) store.subscribers = [];
    const emailLower = parsed.data.email.toLowerCase();
    const existing = store.subscribers.find((s) => s.email.toLowerCase() === emailLower);
    if (existing) {
      existing.active = true;
      if (parsed.data.name) existing.name = parsed.data.name;
      saveStore(store);
      return res.json({ subscribed: true, alreadyExists: true });
    }
    store.subscribers.unshift({
      id: `sub-${crypto.randomUUID().slice(0, 8)}`,
      email: emailLower,
      name: parsed.data.name,
      segment: "Courtyard Diners",
      active: true,
      subscribedAt: (/* @__PURE__ */ new Date()).toISOString()
    });
    saveStore(store);
    res.status(201).json({ subscribed: true });
  });
  app2.post("/api/reviews", (req, res) => {
    const schema = z.object({
      productId: z.string().max(80).optional(),
      dishName: z.string().trim().min(2).max(120),
      customerName: z.string().trim().min(2).max(100),
      rating: z.number().int().min(1).max(5),
      comment: z.string().trim().min(4).max(500)
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid review details." });
    const store = getStore();
    if (!store.reviews) store.reviews = [];
    const review = {
      id: `rev-${crypto.randomUUID().slice(0, 8)}`,
      ...parsed.data,
      status: "pending",
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    store.reviews.unshift(review);
    pushNotification("review", `New review for ${review.dishName}`, `${review.customerName} rated ${review.rating}/5.`, "reviews");
    saveStore(store);
    res.status(201).json(review);
  });
  app2.post("/api/campaigns/:id/track", (req, res) => {
    const schema = z.object({ event: z.enum(["impression", "click", "conversion"]) });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid tracking event." });
    const store = getStore();
    const cmp = (store.campaigns || []).find((c) => c.id === req.params.id);
    if (!cmp) return res.status(404).json({ error: "Campaign not found." });
    if (parsed.data.event === "impression") cmp.impressions += 1;
    if (parsed.data.event === "click") cmp.clicks += 1;
    if (parsed.data.event === "conversion") cmp.conversions += 1;
    saveStore(store);
    res.json({ ok: true });
  });
  app2.get("/api/admin/me", requireAdmin2, (req, res) => {
    const role = req.auth?.adminRole || "super_admin";
    res.json({
      email: req.auth?.email,
      name: req.auth?.adminName || "Super Admin",
      role,
      permissions: getPermissionsForRole(role)
    });
  });
  app2.get("/api/admin/pulse", requireAdmin2, (_req, res) => {
    const store = getStore();
    const pendingOrders = store.orders.filter((o) => o.status === "pending").length;
    const preparingOrders = store.orders.filter((o) => o.status === "preparing").length;
    const readyOrders = store.orders.filter((o) => o.status === "ready").length;
    const unreadNotifications = (store.notifications || []).filter((n) => !n.read).length;
    const lowStockCount = (store.ingredients || []).filter((i) => i.stockQty <= i.minStock).length;
    const pendingReviews = (store.reviews || []).filter((r) => r.status === "pending").length;
    res.json({
      pendingOrders,
      preparingOrders,
      readyOrders,
      unreadNotifications,
      lowStockCount,
      pendingReviews,
      cmsVersion: `v${store.cmsVersionCounter || 1}`,
      timestamp: (/* @__PURE__ */ new Date()).toISOString()
    });
  });
  app2.get("/api/admin/analytics", requirePerm("analytics.view"), (req, res) => {
    const range = String(req.query.range || "30d");
    const from = typeof req.query.from === "string" ? req.query.from : void 0;
    const to = typeof req.query.to === "string" ? req.query.to : void 0;
    res.json(buildAnalytics(range, from, to));
  });
  app2.get("/api/admin/dashboard-layout", requireAdmin2, (_req, res) => {
    res.json(getStore().dashboardWidgets || []);
  });
  app2.put("/api/admin/dashboard-layout", requireAdmin2, (req, res) => {
    const schema = z.array(
      z.object({
        id: z.string(),
        title: z.string().max(80),
        size: z.enum(["sm", "md", "lg", "full"]),
        visible: z.boolean(),
        order: z.number().int()
      })
    );
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid widget layout." });
    const store = getStore();
    store.dashboardWidgets = parsed.data;
    saveStore(store);
    res.json(store.dashboardWidgets);
  });
  app2.post("/api/admin/categories", requirePerm("menu.manage"), (req, res) => {
    const schema = z.object({
      name: z.string().trim().min(2).max(80),
      chineseName: z.string().trim().max(24).default(""),
      description: z.string().trim().max(240).default(""),
      sortOrder: z.number().int().min(1).max(200).optional()
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid category details." });
    const store = getStore();
    const slug = parsed.data.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const cat = {
      id: `cat-${crypto.randomUUID().slice(0, 6)}`,
      name: parsed.data.name,
      chineseName: parsed.data.chineseName,
      slug,
      description: parsed.data.description,
      sortOrder: parsed.data.sortOrder ?? store.categories.length + 1
    };
    store.categories.push(cat);
    pushAuditLog(req, "CREATE", "Category", `Created category "${cat.name}"`);
    saveStore(store);
    res.status(201).json(cat);
  });
  app2.put("/api/admin/categories/:id", requirePerm("menu.manage"), (req, res) => {
    const schema = z.object({
      name: z.string().trim().min(2).max(80),
      chineseName: z.string().trim().max(24),
      description: z.string().trim().max(240),
      sortOrder: z.number().int().min(1).max(200)
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid category update." });
    const store = getStore();
    const cat = store.categories.find((c) => c.id === req.params.id);
    if (!cat) return res.status(404).json({ error: "Category not found." });
    Object.assign(cat, parsed.data);
    pushAuditLog(req, "UPDATE", "Category", `Updated category "${cat.name}"`);
    saveStore(store);
    res.json(cat);
  });
  app2.delete("/api/admin/categories/:id", requirePerm("menu.manage"), (req, res) => {
    const store = getStore();
    const inUse = store.products.some((p) => p.categoryId === req.params.id);
    if (inUse) return res.status(409).json({ error: "Cannot delete a category that still contains dishes." });
    store.categories = store.categories.filter((c) => c.id !== req.params.id);
    pushAuditLog(req, "DELETE", "Category", `Deleted category ${req.params.id}`);
    saveStore(store);
    res.json({ deleted: true });
  });
  app2.post("/api/admin/tables", requirePerm("tables.manage"), (req, res) => {
    const schema = z.object({
      number: z.string().trim().min(1).max(20),
      zone: z.enum(["Main Room", "Bamboo Courtyard", "Tea Counter", "Private Salon"]),
      capacity: z.number().int().min(1).max(24)
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid table details." });
    const store = getStore();
    const table = { id: `tbl-${crypto.randomUUID().slice(0, 6)}`, ...parsed.data, status: "available" };
    store.tables.push(table);
    pushAuditLog(req, "CREATE", "Table", `Added table ${table.number} (${table.zone})`);
    saveStore(store);
    res.status(201).json(table);
  });
  app2.delete("/api/admin/tables/:id", requirePerm("tables.manage"), (req, res) => {
    const store = getStore();
    store.tables = store.tables.filter((t) => t.id !== req.params.id);
    saveStore(store);
    res.json({ deleted: true });
  });
  app2.get("/api/admin/inventory", requirePerm("inventory.manage"), (_req, res) => {
    const store = getStore();
    res.json({
      ingredients: store.ingredients || [],
      purchases: store.purchases || [],
      autoStockAvailability: Boolean(store.settings.autoStockAvailability)
    });
  });
  app2.post("/api/admin/inventory/ingredients", requirePerm("inventory.manage"), (req, res) => {
    const schema = z.object({
      name: z.string().trim().min(2).max(100),
      category: z.string().trim().min(2).max(60),
      unit: z.string().trim().min(1).max(16),
      stockQty: z.number().min(0).max(1e5),
      minStock: z.number().min(0).max(1e5),
      costPerUnit: z.number().min(0).max(1e4),
      supplier: z.string().trim().max(100),
      linkedProductIds: z.array(z.string()).default([])
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid ingredient details." });
    const store = getStore();
    if (!store.ingredients) store.ingredients = [];
    const item = {
      id: `ing-${crypto.randomUUID().slice(0, 6)}`,
      ...parsed.data,
      lastRestockedAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    store.ingredients.unshift(item);
    syncIngredientAvailability(item);
    pushAuditLog(req, "CREATE", "Inventory", `Added ingredient "${item.name}"`);
    saveStore(store);
    res.status(201).json(item);
  });
  app2.patch("/api/admin/inventory/ingredients/:id", requirePerm("inventory.manage"), (req, res) => {
    const schema = z.object({
      stockQty: z.number().min(0).max(1e5).optional(),
      minStock: z.number().min(0).max(1e5).optional(),
      costPerUnit: z.number().min(0).max(1e4).optional(),
      supplier: z.string().trim().max(100).optional(),
      linkedProductIds: z.array(z.string()).optional()
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid stock adjustment." });
    const store = getStore();
    const item = (store.ingredients || []).find((i) => i.id === req.params.id);
    if (!item) return res.status(404).json({ error: "Ingredient not found." });
    Object.assign(item, parsed.data);
    if (parsed.data.stockQty !== void 0) {
      item.lastRestockedAt = (/* @__PURE__ */ new Date()).toISOString();
      if (item.stockQty <= item.minStock) {
        pushNotification(
          "inventory",
          `Low stock: ${item.name}`,
          `${item.stockQty} ${item.unit} left (threshold ${item.minStock} ${item.unit}).`,
          "inventory"
        );
      }
    }
    syncIngredientAvailability(item);
    pushAuditLog(req, "UPDATE", "Inventory", `Adjusted "${item.name}" to ${item.stockQty} ${item.unit}`);
    saveStore(store);
    res.json(item);
  });
  app2.post("/api/admin/inventory/purchase", requirePerm("inventory.manage"), (req, res) => {
    const schema = z.object({
      ingredientId: z.string(),
      quantity: z.number().positive().max(1e4),
      totalCost: z.number().nonnegative().max(1e5),
      supplier: z.string().trim().min(1).max(100)
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid purchase record." });
    const store = getStore();
    const item = (store.ingredients || []).find((i) => i.id === parsed.data.ingredientId);
    if (!item) return res.status(404).json({ error: "Ingredient not found." });
    item.stockQty = Number((item.stockQty + parsed.data.quantity).toFixed(2));
    item.lastRestockedAt = (/* @__PURE__ */ new Date()).toISOString();
    if (!store.purchases) store.purchases = [];
    const purchase = {
      id: `pur-${crypto.randomUUID().slice(0, 6)}`,
      ingredientId: item.id,
      ingredientName: item.name,
      quantity: parsed.data.quantity,
      totalCost: parsed.data.totalCost,
      supplier: parsed.data.supplier,
      recordedBy: req.auth?.email || "admin",
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    store.purchases.unshift(purchase);
    if (parsed.data.totalCost > 0) {
      if (!store.expenses) store.expenses = [];
      store.expenses.unshift({
        id: `exp-${crypto.randomUUID().slice(0, 6)}`,
        title: `Restock: ${item.name} (+${parsed.data.quantity} ${item.unit})`,
        category: "Ingredients",
        amount: parsed.data.totalCost,
        date: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
        vendor: parsed.data.supplier,
        recordedBy: req.auth?.email || "admin",
        createdAt: (/* @__PURE__ */ new Date()).toISOString()
      });
    }
    syncIngredientAvailability(item);
    pushAuditLog(req, "PURCHASE", "Inventory", `Restocked ${item.name} (+${parsed.data.quantity} ${item.unit})`);
    saveStore(store);
    res.status(201).json({ ingredient: item, purchase });
  });
  app2.delete("/api/admin/inventory/ingredients/:id", requirePerm("inventory.manage"), (req, res) => {
    const store = getStore();
    store.ingredients = (store.ingredients || []).filter((i) => i.id !== req.params.id);
    saveStore(store);
    res.json({ deleted: true });
  });
  app2.get("/api/admin/expenses", requirePerm("finance.manage"), (_req, res) => {
    res.json(getStore().expenses || []);
  });
  app2.post("/api/admin/expenses", requirePerm("finance.manage"), (req, res) => {
    const schema = z.object({
      title: z.string().trim().min(2).max(120),
      category: z.enum([
        "Ingredients",
        "Payroll",
        "Rent & Utilities",
        "Tea & Wine",
        "Packaging",
        "Marketing",
        "Equipment",
        "Other"
      ]),
      amount: z.number().positive().max(1e6),
      date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      vendor: z.string().trim().min(1).max(100),
      notes: z.string().trim().max(260).optional()
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid expense record." });
    const store = getStore();
    if (!store.expenses) store.expenses = [];
    const exp = {
      id: `exp-${crypto.randomUUID().slice(0, 6)}`,
      ...parsed.data,
      recordedBy: req.auth?.email || "admin",
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    store.expenses.unshift(exp);
    pushAuditLog(req, "CREATE", "Expense", `Recorded $${exp.amount} for "${exp.title}"`);
    saveStore(store);
    res.status(201).json(exp);
  });
  app2.delete("/api/admin/expenses/:id", requirePerm("finance.manage"), (req, res) => {
    const store = getStore();
    store.expenses = (store.expenses || []).filter((e) => e.id !== req.params.id);
    pushAuditLog(req, "DELETE", "Expense", `Deleted expense ${req.params.id}`);
    saveStore(store);
    res.json({ deleted: true });
  });
  app2.get("/api/admin/reviews", requirePerm("customers.view"), (_req, res) => {
    res.json(getStore().reviews || []);
  });
  app2.patch("/api/admin/reviews/:id", requirePerm("marketing.manage"), (req, res) => {
    const schema = z.object({ status: z.enum(["published", "pending", "hidden"]) });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid review status." });
    const store = getStore();
    const rev = (store.reviews || []).find((r) => r.id === req.params.id);
    if (!rev) return res.status(404).json({ error: "Review not found." });
    rev.status = parsed.data.status;
    pushAuditLog(req, "MODERATE", "Review", `Marked review ${rev.id} as ${rev.status}`);
    saveStore(store);
    res.json(rev);
  });
  app2.delete("/api/admin/reviews/:id", requirePerm("marketing.manage"), (req, res) => {
    const store = getStore();
    store.reviews = (store.reviews || []).filter((r) => r.id !== req.params.id);
    saveStore(store);
    res.json({ deleted: true });
  });
  app2.get("/api/admin/campaigns", requirePerm("marketing.manage"), (_req, res) => {
    const store = getStore();
    res.json({
      campaigns: store.campaigns || [],
      subscribers: store.subscribers || []
    });
  });
  app2.post("/api/admin/campaigns", requirePerm("marketing.manage"), (req, res) => {
    const schema = z.object({
      name: z.string().trim().min(2).max(120),
      channel: z.enum(["Homepage", "Email", "Newsletter", "Social"]),
      status: z.enum(["draft", "active", "paused", "ended"]).default("active"),
      couponCode: z.string().trim().max(24).optional(),
      audience: z.string().trim().max(100),
      startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      budget: z.number().nonnegative().max(1e5)
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid campaign details." });
    const store = getStore();
    if (!store.campaigns) store.campaigns = [];
    const cmp = {
      id: `cmp-${crypto.randomUUID().slice(0, 6)}`,
      ...parsed.data,
      impressions: 0,
      clicks: 0,
      conversions: 0,
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    store.campaigns.unshift(cmp);
    pushAuditLog(req, "CREATE", "Campaign", `Created campaign "${cmp.name}"`);
    saveStore(store);
    res.status(201).json(cmp);
  });
  app2.patch("/api/admin/campaigns/:id", requirePerm("marketing.manage"), (req, res) => {
    const schema = z.object({ status: z.enum(["draft", "active", "paused", "ended"]) });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid campaign status." });
    const store = getStore();
    const cmp = (store.campaigns || []).find((c) => c.id === req.params.id);
    if (!cmp) return res.status(404).json({ error: "Campaign not found." });
    cmp.status = parsed.data.status;
    saveStore(store);
    res.json(cmp);
  });
  app2.delete("/api/admin/campaigns/:id", requirePerm("marketing.manage"), (req, res) => {
    const store = getStore();
    store.campaigns = (store.campaigns || []).filter((c) => c.id !== req.params.id);
    saveStore(store);
    res.json({ deleted: true });
  });
  app2.delete("/api/admin/newsletter/:id", requirePerm("marketing.manage"), (req, res) => {
    const store = getStore();
    store.subscribers = (store.subscribers || []).filter((s) => s.id !== req.params.id);
    saveStore(store);
    res.json({ deleted: true });
  });
  app2.get("/api/admin/cms", requireAdmin2, (req, res) => {
    if (!hasPermission(req, "cms.manage") && !hasPermission(req, "design.manage")) {
      return res.status(403).json({ error: "CMS or Design permission required." });
    }
    const store = getStore();
    res.json({
      cmsPublished: store.cmsPublished,
      cmsDraft: store.cmsDraft,
      designPublished: store.designPublished,
      designDraft: store.designDraft,
      versions: store.cmsVersions || [],
      cmsVersion: `v${store.cmsVersionCounter || 1}`
    });
  });
  app2.put("/api/admin/cms/draft", requirePerm("cms.manage"), (req, res) => {
    const body = req.body;
    if (!body || !Array.isArray(body.homepageSections) || !Array.isArray(body.pages)) {
      return res.status(400).json({ error: "Invalid CMS draft payload." });
    }
    const store = getStore();
    store.cmsDraft = body;
    saveStore(store);
    res.json({ saved: true, cmsDraft: store.cmsDraft });
  });
  app2.post("/api/admin/cms/publish", requirePerm("cms.manage"), (req, res) => {
    const note = typeof req.body?.note === "string" ? req.body.note.slice(0, 160) : "Published CMS update";
    const store = getStore();
    if (req.body?.cmsDraft && Array.isArray(req.body.cmsDraft.homepageSections)) {
      store.cmsDraft = req.body.cmsDraft;
    }
    store.cmsPublished = clone2(store.cmsDraft);
    store.cmsVersionCounter = (store.cmsVersionCounter || 1) + 1;
    if (!store.cmsVersions) store.cmsVersions = [];
    store.cmsVersions.unshift({
      id: `ver-${crypto.randomUUID().slice(0, 8)}`,
      label: `v${store.cmsVersionCounter} \xB7 CMS`,
      kind: "cms",
      status: "published",
      createdAt: (/* @__PURE__ */ new Date()).toISOString(),
      createdBy: req.auth?.email || "Super Admin",
      note,
      cms: clone2(store.cmsPublished)
    });
    store.cmsVersions = store.cmsVersions.slice(0, 25);
    pushAuditLog(req, "PUBLISH", "CMS", note);
    saveStore(store);
    res.json({
      published: true,
      cmsVersion: `v${store.cmsVersionCounter}`,
      cmsPublished: store.cmsPublished,
      versions: store.cmsVersions
    });
  });
  app2.put("/api/admin/design/draft", requirePerm("design.manage"), (req, res) => {
    const body = req.body;
    if (!body || !body.themes || !body.themes.morning || !body.themes.night) {
      return res.status(400).json({ error: "Invalid design draft payload." });
    }
    const store = getStore();
    store.designDraft = body;
    saveStore(store);
    res.json({ saved: true, designDraft: store.designDraft });
  });
  app2.post("/api/admin/design/publish", requirePerm("design.manage"), (req, res) => {
    const note = typeof req.body?.note === "string" ? req.body.note.slice(0, 160) : "Published design & theme update";
    const store = getStore();
    if (req.body?.designDraft && req.body.designDraft.themes) {
      store.designDraft = req.body.designDraft;
    }
    store.designPublished = clone2(store.designDraft);
    store.cmsVersionCounter = (store.cmsVersionCounter || 1) + 1;
    if (!store.cmsVersions) store.cmsVersions = [];
    store.cmsVersions.unshift({
      id: `ver-${crypto.randomUUID().slice(0, 8)}`,
      label: `v${store.cmsVersionCounter} \xB7 Design`,
      kind: "design",
      status: "published",
      createdAt: (/* @__PURE__ */ new Date()).toISOString(),
      createdBy: req.auth?.email || "Super Admin",
      note,
      design: clone2(store.designPublished)
    });
    store.cmsVersions = store.cmsVersions.slice(0, 25);
    pushAuditLog(req, "PUBLISH", "Design & Theme", note);
    saveStore(store);
    res.json({
      published: true,
      cmsVersion: `v${store.cmsVersionCounter}`,
      designPublished: store.designPublished,
      versions: store.cmsVersions
    });
  });
  app2.post("/api/admin/cms/versions/:id/restore", requirePerm("cms.manage"), (req, res) => {
    const store = getStore();
    const snap = (store.cmsVersions || []).find((v) => v.id === req.params.id);
    if (!snap) return res.status(404).json({ error: "Version snapshot not found." });
    if (snap.kind === "cms" && snap.cms) {
      store.cmsDraft = clone2(snap.cms);
    }
    if (snap.kind === "design" && snap.design) {
      store.designDraft = clone2(snap.design);
    }
    pushAuditLog(req, "RESTORE", snap.kind === "cms" ? "CMS" : "Design", `Restored ${snap.label} into draft`);
    saveStore(store);
    res.json({
      restored: true,
      cmsDraft: store.cmsDraft,
      designDraft: store.designDraft
    });
  });
  app2.post("/api/admin/design/reset", requirePerm("design.manage"), (req, res) => {
    const scope = typeof req.body?.theme === "string" ? req.body.theme : "all";
    const store = getStore();
    if (scope === "all") {
      store.designDraft = clone2(DEFAULT_DESIGN_SYSTEM);
    } else if (["morning", "afternoon", "evening", "night"].includes(scope) && store.designDraft) {
      const k = scope;
      store.designDraft.themes[k] = clone2(DEFAULT_DESIGN_SYSTEM.themes[k]);
    }
    pushAuditLog(req, "RESET", "Design & Theme", `Reset theme (${scope}) to default in draft`);
    saveStore(store);
    res.json({ designDraft: store.designDraft });
  });
  app2.get("/api/admin/staff", requirePerm("users.manage"), (_req, res) => {
    const store = getStore();
    const sanitized = (store.adminStaff || []).map(({ passwordHash: _p, ...rest }) => rest);
    res.json({
      staff: sanitized,
      rolePermissions: store.rolePermissions || DEFAULT_ROLE_PERMISSIONS,
      allPermissions: ALL_PERMISSIONS
    });
  });
  app2.post("/api/admin/staff", requirePerm("users.manage"), (req, res) => {
    const schema = z.object({
      name: z.string().trim().min(2).max(100),
      email: z.string().trim().email().max(150),
      password: z.string().min(8).max(120),
      role: z.enum([
        "super_admin",
        "restaurant_manager",
        "order_manager",
        "kitchen_staff",
        "marketing_manager",
        "content_editor",
        "financial_manager"
      ])
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid staff member fields (password min 8 chars)." });
    const store = getStore();
    if (!store.adminStaff) store.adminStaff = [];
    const emailLower = parsed.data.email.toLowerCase();
    if (store.adminStaff.some((s) => s.email.toLowerCase() === emailLower)) {
      return res.status(409).json({ error: "Staff email already exists." });
    }
    const created = {
      id: `stf-${crypto.randomUUID().slice(0, 6)}`,
      name: parsed.data.name,
      email: emailLower,
      role: parsed.data.role,
      active: true,
      passwordHash: hashPassword2(parsed.data.password),
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    store.adminStaff.unshift(created);
    pushAuditLog(req, "CREATE", "Staff User", `Invited ${created.email} (${created.role})`);
    saveStore(store);
    const { passwordHash: _p, ...rest } = created;
    res.status(201).json(rest);
  });
  app2.patch("/api/admin/staff/:id", requirePerm("users.manage"), (req, res) => {
    const schema = z.object({
      role: z.enum([
        "super_admin",
        "restaurant_manager",
        "order_manager",
        "kitchen_staff",
        "marketing_manager",
        "content_editor",
        "financial_manager"
      ]).optional(),
      active: z.boolean().optional()
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid staff update." });
    const store = getStore();
    const member = (store.adminStaff || []).find((s) => s.id === req.params.id);
    if (!member) return res.status(404).json({ error: "Staff member not found." });
    if (parsed.data.role) member.role = parsed.data.role;
    if (parsed.data.active !== void 0) member.active = parsed.data.active;
    pushAuditLog(req, "UPDATE", "Staff User", `Updated ${member.email} (${member.role}, active=${member.active})`);
    saveStore(store);
    const { passwordHash: _p, ...rest } = member;
    res.json(rest);
  });
  app2.delete("/api/admin/staff/:id", requirePerm("users.manage"), (req, res) => {
    const store = getStore();
    store.adminStaff = (store.adminStaff || []).filter((s) => s.id !== req.params.id);
    pushAuditLog(req, "DELETE", "Staff User", `Removed staff ${req.params.id}`);
    saveStore(store);
    res.json({ deleted: true });
  });
  app2.put("/api/admin/roles", requirePerm("users.manage"), (req, res) => {
    const schema = z.object({
      role: z.enum([
        "restaurant_manager",
        "order_manager",
        "kitchen_staff",
        "marketing_manager",
        "content_editor",
        "financial_manager"
      ]),
      permissions: z.array(z.string())
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid role permission update." });
    const store = getStore();
    if (!store.rolePermissions) store.rolePermissions = clone2(DEFAULT_ROLE_PERMISSIONS);
    const allowed = parsed.data.permissions.filter(
      (p) => ALL_PERMISSIONS.includes(p)
    );
    store.rolePermissions[parsed.data.role] = allowed;
    pushAuditLog(req, "UPDATE", "Role Permissions", `Updated permissions for ${parsed.data.role}`);
    saveStore(store);
    res.json(store.rolePermissions);
  });
  app2.get("/api/admin/notifications", requireAdmin2, (_req, res) => {
    const store = getStore();
    res.json({
      notifications: store.notifications || [],
      prefs: store.notificationPrefs
    });
  });
  app2.post("/api/admin/notifications/read-all", requireAdmin2, (_req, res) => {
    const store = getStore();
    for (const n of store.notifications || []) n.read = true;
    saveStore(store);
    res.json({ ok: true });
  });
  app2.patch("/api/admin/notifications/:id", requireAdmin2, (req, res) => {
    const store = getStore();
    const n = (store.notifications || []).find((x) => x.id === req.params.id);
    if (n) n.read = true;
    saveStore(store);
    res.json({ ok: true });
  });
  app2.put("/api/admin/notification-prefs", requireAdmin2, (req, res) => {
    const schema = z.object({
      newOrders: z.boolean(),
      cancelledOrders: z.boolean(),
      newReservations: z.boolean(),
      lowInventory: z.boolean(),
      reviews: z.boolean(),
      refunds: z.boolean()
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid notification preferences." });
    const store = getStore();
    store.notificationPrefs = parsed.data;
    saveStore(store);
    res.json(store.notificationPrefs);
  });
  app2.get("/api/admin/audit-logs", requirePerm("logs.view"), (_req, res) => {
    res.json(getStore().auditLogs || []);
  });
  app2.get("/api/admin/export/analytics.csv", requirePerm("analytics.view"), (req, res) => {
    const range = String(req.query.range || "30d");
    const data = buildAnalytics(range);
    const header = ["Date", "Revenue", "Expenses", "Net Cash Flow", "Orders"].map(escapeCsvCell2).join(",");
    const rows = data.revenueSeries.map(
      (r) => [r.date, r.revenue.toFixed(2), r.expenses.toFixed(2), r.profit.toFixed(2), r.orders].map(escapeCsvCell2).join(",")
    );
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", `attachment; filename="suyan-analytics-${range}.csv"`);
    res.send([header, ...rows].join("\n"));
  });
  app2.get("/api/admin/export/expenses.csv", requirePerm("finance.manage"), (_req, res) => {
    const exps = getStore().expenses || [];
    const header = ["Date", "Title", "Category", "Vendor", "Amount", "Recorded By"].map(escapeCsvCell2).join(",");
    const rows = exps.map(
      (e) => [e.date, e.title, e.category, e.vendor, e.amount.toFixed(2), e.recordedBy].map(escapeCsvCell2).join(",")
    );
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", 'attachment; filename="suyan-expenses.csv"');
    res.send([header, ...rows].join("\n"));
  });
  app2.get("/api/admin/backup", requirePerm("backup.manage"), (req, res) => {
    const store = getStore();
    const safeBackup = {
      exportedAt: (/* @__PURE__ */ new Date()).toISOString(),
      restaurant: store.settings.name,
      settings: store.settings,
      categories: store.categories,
      products: store.products,
      tables: store.tables,
      ingredients: store.ingredients,
      purchases: store.purchases,
      expenses: store.expenses,
      orders: store.orders,
      reservations: store.reservations,
      coupons: store.coupons,
      banners: store.banners,
      campaigns: store.campaigns,
      reviews: store.reviews,
      subscribers: store.subscribers,
      cmsPublished: store.cmsPublished,
      designPublished: store.designPublished,
      cmsVersions: store.cmsVersions,
      rolePermissions: store.rolePermissions
    };
    pushAuditLog(req, "BACKUP", "Database", "Exported sanitized JSON database snapshot");
    saveStore(store);
    res.setHeader("Content-Type", "application/json");
    res.setHeader("Content-Disposition", 'attachment; filename="suyan-backup.json"');
    res.send(JSON.stringify(safeBackup, null, 2));
  });
}

// server.ts
var IS_VERCEL2 = Boolean(process.env.VERCEL || process.env.VERCEL_ENV);
var PORT = Number(process.env.PORT || 3e3);
var SESSION_SECRET = process.env.SESSION_SECRET || crypto2.randomBytes(32).toString("hex");
function hashPassword(password) {
  const salt = crypto2.randomBytes(16).toString("hex");
  const derived = crypto2.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}
function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(":")) return false;
  const [salt, keyHex] = storedHash.split(":");
  if (!salt || !keyHex) return false;
  const derived = crypto2.scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(keyHex, "hex");
  if (derived.length !== storedBuf.length) return false;
  return crypto2.timingSafeEqual(derived, storedBuf);
}
function signToken(payload, ttlHours = 24) {
  const full = {
    ...payload,
    exp: Date.now() + ttlHours * 60 * 60 * 1e3
  };
  const encoded = Buffer.from(JSON.stringify(full)).toString("base64url");
  const sig = crypto2.createHmac("sha256", SESSION_SECRET).update(encoded).digest("base64url");
  return `${encoded}.${sig}`;
}
function verifyToken(token) {
  try {
    const [encoded, sig] = token.split(".");
    if (!encoded || !sig) return null;
    const expected = crypto2.createHmac("sha256", SESSION_SECRET).update(encoded).digest("base64url");
    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !crypto2.timingSafeEqual(a, b)) return null;
    const parsed = JSON.parse(Buffer.from(encoded, "base64url").toString("utf-8"));
    if (!parsed || typeof parsed.exp !== "number" || parsed.exp < Date.now()) return null;
    return parsed;
  } catch {
    return null;
  }
}
function extractAuth(req) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) return null;
  return verifyToken(header.slice(7).trim());
}
function requireAuth(req, res, next) {
  const payload = extractAuth(req);
  if (!payload) {
    return res.status(401).json({ error: "Authentication required." });
  }
  req.auth = payload;
  next();
}
function requireAdmin(req, res, next) {
  const payload = extractAuth(req);
  if (!payload || payload.role !== "admin") {
    return res.status(403).json({ error: "Admin authorization required." });
  }
  req.auth = payload;
  next();
}
function sanitizeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    addresses: user.addresses,
    favoriteIds: user.favoriteIds,
    createdAt: user.createdAt
  };
}
function hasEnvAdminPasscode() {
  return Boolean(process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0);
}
function verifyAdminPasscode(passcode) {
  if (hasEnvAdminPasscode()) {
    const expected = Buffer.from(process.env.ADMIN_PASSCODE.trim());
    const provided = Buffer.from(passcode);
    if (expected.length !== provided.length) return false;
    return crypto2.timingSafeEqual(expected, provided);
  }
  const store = getStore();
  if (!store.adminCredentialHash) return false;
  return verifyPassword(passcode, store.adminCredentialHash);
}
function computeSafeTotals(items, fulfillmentType, couponCode) {
  const store = getStore();
  const resolvedItems = [];
  let subtotal = 0;
  for (const raw of items) {
    const product = store.products.find((p) => p.id === raw.productId);
    if (!product || !product.available) {
      throw new Error(`One of the selected dishes is currently unavailable.`);
    }
    const qty = Math.max(1, Math.min(25, Math.floor(raw.quantity)));
    let unitPrice = product.price;
    const validOptions = [];
    for (const opt of raw.selectedOptions || []) {
      const grp = product.customizations.find((g) => g.name === opt.group);
      const foundOpt = grp?.options.find((o) => o.label === opt.label);
      if (foundOpt) {
        unitPrice += foundOpt.priceDelta;
        validOptions.push({ group: opt.group, label: opt.label, priceDelta: foundOpt.priceDelta });
      }
    }
    unitPrice = Number(unitPrice.toFixed(2));
    subtotal += unitPrice * qty;
    resolvedItems.push({
      productId: product.id,
      name: product.name,
      price: unitPrice,
      quantity: qty,
      selectedOptions: validOptions,
      note: raw.note ? raw.note.slice(0, 200) : void 0
    });
  }
  subtotal = Number(subtotal.toFixed(2));
  let discount = 0;
  let appliedCoupon;
  if (couponCode && couponCode.trim()) {
    const code = couponCode.trim().toUpperCase();
    const coupon = store.coupons.find((c) => c.code.toUpperCase() === code && c.active);
    if (coupon && subtotal >= coupon.minOrder) {
      const expTime = new Date(coupon.expiresAt).getTime();
      if (!Number.isNaN(expTime) && expTime >= Date.now() - 864e5) {
        if (coupon.discountType === "percent") {
          discount = Number((subtotal * coupon.value / 100).toFixed(2));
        } else {
          discount = Math.min(subtotal, Number(coupon.value.toFixed(2)));
        }
        appliedCoupon = coupon.code.toUpperCase();
      }
    }
  }
  const discountedSubtotal = Math.max(0, subtotal - discount);
  const deliveryFee = fulfillmentType === "delivery" && discountedSubtotal < store.settings.freeDeliveryThreshold ? store.settings.deliveryFee : 0;
  const tax = Number((discountedSubtotal * store.settings.taxRate).toFixed(2));
  const total = Number((discountedSubtotal + deliveryFee + tax).toFixed(2));
  return { resolvedItems, subtotal, discount, appliedCoupon, deliveryFee, tax, total };
}
function escapeCsvCell(value) {
  const str = String(value ?? "");
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}
function createApp() {
  const app2 = express();
  app2.disable("x-powered-by");
  app2.use(express.json({ limit: "8mb" }));
  app2.use(
    "/uploads",
    express.static(UPLOADS_DIR, {
      dotfiles: "ignore",
      index: false,
      maxAge: "1d"
    })
  );
  app2.get("/api/bootstrap", (_req, res) => {
    const store = getStore();
    const activeBanner = store.banners.find((b) => b.active) || null;
    const availablePromoCodes = store.coupons.filter((c) => c.active && new Date(c.expiresAt).getTime() >= Date.now() - 864e5).map((c) => ({ code: c.code, description: c.description, minOrder: c.minOrder }));
    const cmsVersion = `v${store.cmsVersionCounter || 1}`;
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("ETag", `"suyan-${cmsVersion}"`);
    res.json({
      settings: store.settings,
      categories: [...store.categories].sort((a, b) => a.sortOrder - b.sortOrder),
      products: store.products,
      tables: store.tables,
      activeBanner,
      availablePromoCodes,
      cms: store.cmsPublished,
      design: store.designPublished,
      reviews: (store.reviews || []).filter((r) => r.status === "published"),
      cmsVersion
    });
  });
  app2.post("/api/coupons/validate", (req, res) => {
    const schema = z2.object({
      code: z2.string().min(1).max(40),
      subtotal: z2.number().nonnegative()
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid coupon request." });
    const store = getStore();
    const normalized = parsed.data.code.trim().toUpperCase();
    const coupon = store.coupons.find((c) => c.code.toUpperCase() === normalized && c.active);
    if (!coupon) {
      return res.status(404).json({ error: "Coupon code not found or inactive." });
    }
    if (new Date(coupon.expiresAt).getTime() < Date.now() - 864e5) {
      return res.status(400).json({ error: "This coupon has expired." });
    }
    if (parsed.data.subtotal < coupon.minOrder) {
      return res.status(400).json({
        error: `Minimum order of ${store.settings.currencySymbol}${coupon.minOrder.toFixed(2)} required.`
      });
    }
    const discount = coupon.discountType === "percent" ? Number((parsed.data.subtotal * coupon.value / 100).toFixed(2)) : Math.min(parsed.data.subtotal, coupon.value);
    res.json({
      code: coupon.code.toUpperCase(),
      description: coupon.description,
      discountType: coupon.discountType,
      value: coupon.value,
      discount
    });
  });
  app2.post("/api/orders", (req, res) => {
    const schema = z2.object({
      customerName: z2.string().trim().min(2).max(100),
      customerEmail: z2.string().trim().email().max(150),
      customerPhone: z2.string().trim().min(6).max(30),
      fulfillmentType: z2.enum(["delivery", "pickup"]),
      deliveryAddress: z2.string().trim().max(260).optional(),
      couponCode: z2.string().trim().max(40).optional(),
      paymentMethod: z2.enum(["card", "apple_pay", "pay_at_pickup"]),
      notes: z2.string().trim().max(300).optional(),
      items: z2.array(
        z2.object({
          productId: z2.string().min(1),
          quantity: z2.number().int().min(1).max(25),
          selectedOptions: z2.array(z2.object({ group: z2.string(), label: z2.string() })).optional().default([]),
          note: z2.string().max(200).optional()
        })
      ).min(1).max(40)
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Please complete all required checkout fields." });
    }
    if (parsed.data.fulfillmentType === "delivery" && (!parsed.data.deliveryAddress || parsed.data.deliveryAddress.length < 6)) {
      return res.status(400).json({ error: "Please provide a complete delivery address." });
    }
    try {
      const store = getStore();
      const auth = extractAuth(req);
      const totals = computeSafeTotals(parsed.data.items, parsed.data.fulfillmentType, parsed.data.couponCode);
      const orderNumber = `SY-${store.orderCounter++}`;
      const now = (/* @__PURE__ */ new Date()).toISOString();
      const order = {
        id: `ord-${crypto2.randomUUID().slice(0, 8)}`,
        orderNumber,
        userId: auth?.role === "customer" ? auth.sub : void 0,
        customerName: parsed.data.customerName,
        customerEmail: parsed.data.customerEmail,
        customerPhone: parsed.data.customerPhone,
        fulfillmentType: parsed.data.fulfillmentType,
        deliveryAddress: parsed.data.fulfillmentType === "delivery" ? parsed.data.deliveryAddress : void 0,
        items: totals.resolvedItems,
        subtotal: totals.subtotal,
        discount: totals.discount,
        couponCode: totals.appliedCoupon,
        deliveryFee: totals.deliveryFee,
        tax: totals.tax,
        total: totals.total,
        paymentMethod: parsed.data.paymentMethod,
        paymentStatus: parsed.data.paymentMethod === "pay_at_pickup" ? "pending" : "paid",
        status: "pending",
        notes: parsed.data.notes,
        createdAt: now,
        updatedAt: now
      };
      for (const item of order.items) {
        const prod = store.products.find((p) => p.id === item.productId);
        if (prod) prod.salesCount += item.quantity;
      }
      if (totals.appliedCoupon) {
        const cpn = store.coupons.find((c) => c.code.toUpperCase() === totals.appliedCoupon);
        if (cpn) cpn.usageCount += 1;
      }
      store.orders.unshift(order);
      saveStore(store);
      res.status(201).json(order);
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : "Order could not be processed." });
    }
  });
  app2.get("/api/reservations/availability", (req, res) => {
    const date = String(req.query.date || "");
    const guests = Math.max(1, Math.min(12, Number(req.query.guests || 2)));
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return res.status(400).json({ error: "Valid date (YYYY-MM-DD) required." });
    }
    const store = getStore();
    const timeSlots = ["11:30", "12:15", "13:00", "13:45", "17:30", "18:15", "19:00", "19:45", "20:30", "21:15"];
    const matchingTables = store.tables.filter((t) => t.capacity >= guests);
    const slots = timeSlots.map((time) => {
      const taken = store.reservations.filter(
        (r) => r.date === date && r.time === time && r.status !== "cancelled"
      ).length;
      const availableTables = Math.max(0, matchingTables.length - Math.floor(taken * 0.7));
      return {
        time,
        available: availableTables > 0,
        remainingTables: availableTables
      };
    });
    res.json({ date, guests, slots });
  });
  app2.post("/api/reservations", (req, res) => {
    const schema = z2.object({
      guestName: z2.string().trim().min(2).max(100),
      guestEmail: z2.string().trim().email().max(150),
      guestPhone: z2.string().trim().min(6).max(30),
      date: z2.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      time: z2.string().regex(/^\d{2}:\d{2}$/),
      guests: z2.number().int().min(1).max(12),
      zonePreference: z2.enum(["Main Room", "Bamboo Courtyard", "Tea Counter", "Private Salon", "No Preference"]),
      occasion: z2.string().trim().max(80).optional(),
      specialRequests: z2.string().trim().max(300).optional()
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Please complete all reservation fields." });
    }
    const store = getStore();
    const auth = extractAuth(req);
    const assignedTable = store.tables.find(
      (t) => t.capacity >= parsed.data.guests && (parsed.data.zonePreference === "No Preference" || t.zone === parsed.data.zonePreference)
    ) || store.tables.find((t) => t.capacity >= parsed.data.guests);
    const reservation = {
      id: `res-${crypto2.randomUUID().slice(0, 8)}`,
      confirmationCode: `SYR-${store.reservationCounter++}`,
      userId: auth?.role === "customer" ? auth.sub : void 0,
      guestName: parsed.data.guestName,
      guestEmail: parsed.data.guestEmail,
      guestPhone: parsed.data.guestPhone,
      date: parsed.data.date,
      time: parsed.data.time,
      guests: parsed.data.guests,
      zonePreference: parsed.data.zonePreference,
      tableId: assignedTable?.id,
      occasion: parsed.data.occasion,
      specialRequests: parsed.data.specialRequests,
      status: "confirmed",
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    store.reservations.unshift(reservation);
    saveStore(store);
    res.status(201).json(reservation);
  });
  app2.post("/api/auth/register", (req, res) => {
    const schema = z2.object({
      name: z2.string().trim().min(2).max(100),
      email: z2.string().trim().email().max(150),
      phone: z2.string().trim().min(6).max(30),
      password: z2.string().min(6).max(120)
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Valid name, email, phone, and password (6+ chars) required." });
    }
    const store = getStore();
    const emailLower = parsed.data.email.toLowerCase();
    const existing = store.users.find((u) => u.email.toLowerCase() === emailLower);
    if (existing && existing.passwordHash) {
      return res.status(409).json({ error: "An account with this email already exists." });
    }
    let user = existing;
    if (user) {
      user.name = parsed.data.name;
      user.phone = parsed.data.phone;
      user.passwordHash = hashPassword(parsed.data.password);
    } else {
      user = {
        id: `usr-${crypto2.randomUUID().slice(0, 8)}`,
        name: parsed.data.name,
        email: emailLower,
        phone: parsed.data.phone,
        role: "customer",
        addresses: [],
        favoriteIds: [],
        passwordHash: hashPassword(parsed.data.password),
        createdAt: (/* @__PURE__ */ new Date()).toISOString()
      };
      store.users.unshift(user);
    }
    saveStore(store);
    const token = signToken({ sub: user.id, role: "customer", email: user.email });
    res.status(201).json({ token, user: sanitizeUser(user) });
  });
  app2.post("/api/auth/login", (req, res) => {
    const schema = z2.object({
      email: z2.string().trim().email().max(150),
      password: z2.string().min(1).max(120)
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Please enter a valid email and password." });
    }
    const store = getStore();
    const user = store.users.find((u) => u.email.toLowerCase() === parsed.data.email.toLowerCase());
    if (!user || !user.passwordHash || !verifyPassword(parsed.data.password, user.passwordHash)) {
      return res.status(401).json({ error: "Invalid email or password." });
    }
    const token = signToken({ sub: user.id, role: "customer", email: user.email });
    res.json({ token, user: sanitizeUser(user) });
  });
  app2.get("/api/account/me", requireAuth, (req, res) => {
    if (req.auth?.role === "admin") {
      return res.json({ role: "admin", email: req.auth.email });
    }
    const store = getStore();
    const user = store.users.find((u) => u.id === req.auth.sub);
    if (!user) return res.status(404).json({ error: "Account not found." });
    const orders = store.orders.filter(
      (o) => o.userId === user.id || o.customerEmail.toLowerCase() === user.email.toLowerCase()
    );
    const reservations = store.reservations.filter(
      (r) => r.userId === user.id || r.guestEmail.toLowerCase() === user.email.toLowerCase()
    );
    res.json({ user: sanitizeUser(user), orders, reservations });
  });
  app2.put("/api/account/profile", requireAuth, (req, res) => {
    if (req.auth?.role !== "customer") return res.status(403).json({ error: "Customer account required." });
    const schema = z2.object({
      name: z2.string().trim().min(2).max(100),
      phone: z2.string().trim().min(6).max(30)
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid profile details." });
    const store = getStore();
    const user = store.users.find((u) => u.id === req.auth.sub);
    if (!user) return res.status(404).json({ error: "Account not found." });
    user.name = parsed.data.name;
    user.phone = parsed.data.phone;
    saveStore(store);
    res.json(sanitizeUser(user));
  });
  app2.post("/api/account/addresses", requireAuth, (req, res) => {
    if (req.auth?.role !== "customer") return res.status(403).json({ error: "Customer account required." });
    const schema = z2.object({
      label: z2.string().trim().min(1).max(40),
      street: z2.string().trim().min(4).max(140),
      apartment: z2.string().trim().max(40).optional(),
      city: z2.string().trim().min(2).max(80),
      postalCode: z2.string().trim().min(3).max(20)
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid address fields." });
    const store = getStore();
    const user = store.users.find((u) => u.id === req.auth.sub);
    if (!user) return res.status(404).json({ error: "Account not found." });
    user.addresses.push({ id: `addr-${crypto2.randomUUID().slice(0, 6)}`, ...parsed.data });
    saveStore(store);
    res.status(201).json(sanitizeUser(user));
  });
  app2.delete("/api/account/addresses/:id", requireAuth, (req, res) => {
    if (req.auth?.role !== "customer") return res.status(403).json({ error: "Customer account required." });
    const store = getStore();
    const user = store.users.find((u) => u.id === req.auth.sub);
    if (!user) return res.status(404).json({ error: "Account not found." });
    user.addresses = user.addresses.filter((a) => a.id !== req.params.id);
    saveStore(store);
    res.json(sanitizeUser(user));
  });
  app2.post("/api/account/favorites/:productId", requireAuth, (req, res) => {
    if (req.auth?.role !== "customer") return res.status(403).json({ error: "Customer account required." });
    const store = getStore();
    const user = store.users.find((u) => u.id === req.auth.sub);
    if (!user) return res.status(404).json({ error: "Account not found." });
    const pid = req.params.productId;
    if (!store.products.some((p) => p.id === pid)) {
      return res.status(404).json({ error: "Dish not found." });
    }
    if (user.favoriteIds.includes(pid)) {
      user.favoriteIds = user.favoriteIds.filter((id) => id !== pid);
    } else {
      user.favoriteIds.push(pid);
    }
    saveStore(store);
    res.json(sanitizeUser(user));
  });
  app2.get("/api/admin/status", (_req, res) => {
    const store = getStore();
    const envConfigured = hasEnvAdminPasscode();
    res.json({
      setupRequired: !envConfigured && !store.adminCredentialHash,
      envManaged: envConfigured
    });
  });
  app2.post("/api/admin/setup", (req, res) => {
    const store = getStore();
    if (hasEnvAdminPasscode() || store.adminCredentialHash) {
      return res.status(409).json({ error: "Admin passcode is already configured." });
    }
    const schema = z2.object({ passcode: z2.string().min(8).max(120) });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Choose a strong passcode of at least 8 characters." });
    }
    store.adminCredentialHash = hashPassword(parsed.data.passcode);
    saveStore(store);
    const token = signToken(
      {
        sub: "admin-root",
        role: "admin",
        email: store.settings.email,
        adminRole: "super_admin",
        adminName: "Super Admin"
      },
      12
    );
    res.status(201).json({
      token,
      adminUser: { id: "admin-root", name: "Super Admin", email: store.settings.email, role: "super_admin" },
      permissions: getPermissionsForRole("super_admin")
    });
  });
  app2.post("/api/admin/login", (req, res) => {
    const store = getStore();
    if (req.body?.email && req.body?.password) {
      const schema2 = z2.object({
        email: z2.string().trim().email().max(150),
        password: z2.string().min(1).max(120)
      });
      const parsed2 = schema2.safeParse(req.body);
      if (!parsed2.success) return res.status(400).json({ error: "Valid email and password are required." });
      const staff = (store.adminStaff || []).find(
        (s) => s.email.toLowerCase() === parsed2.data.email.toLowerCase() && s.active
      );
      if (!staff || !verifyPassword(parsed2.data.password, staff.passwordHash)) {
        return res.status(401).json({ error: "Invalid staff credentials or account disabled." });
      }
      staff.lastLoginAt = (/* @__PURE__ */ new Date()).toISOString();
      const token2 = signToken(
        {
          sub: staff.id,
          role: "admin",
          email: staff.email,
          adminRole: staff.role,
          adminName: staff.name
        },
        12
      );
      pushAuditLog(
        { auth: { sub: staff.id, role: "admin", email: staff.email, adminRole: staff.role, exp: Date.now() } },
        "LOGIN",
        "Admin Studio",
        `${staff.name} signed in as ${staff.role}`
      );
      saveStore(store);
      return res.json({
        token: token2,
        adminUser: { id: staff.id, name: staff.name, email: staff.email, role: staff.role },
        permissions: getPermissionsForRole(staff.role)
      });
    }
    const schema = z2.object({ passcode: z2.string().min(1).max(120) });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Passcode or staff credentials are required." });
    }
    if (!verifyAdminPasscode(parsed.data.passcode)) {
      return res.status(401).json({ error: "Invalid admin passcode." });
    }
    const token = signToken(
      {
        sub: "admin-root",
        role: "admin",
        email: store.settings.email,
        adminRole: "super_admin",
        adminName: "Super Admin"
      },
      12
    );
    res.json({
      token,
      adminUser: { id: "admin-root", name: "Super Admin", email: store.settings.email, role: "super_admin" },
      permissions: getPermissionsForRole("super_admin")
    });
  });
  app2.get("/api/admin/dashboard", requireAdmin, (req, res) => {
    const store = getStore();
    const rangeDays = Math.max(7, Math.min(90, Number(req.query.days || 14)));
    const cutoff = Date.now() - rangeDays * 864e5;
    const validOrders = store.orders.filter((o) => o.status !== "cancelled");
    const rangedOrders = validOrders.filter((o) => new Date(o.createdAt).getTime() >= cutoff);
    const revenue = Number(rangedOrders.reduce((s, o) => s + o.total, 0).toFixed(2));
    const totalOrders = store.orders.length;
    const pendingOrders = store.orders.filter((o) => ["pending", "preparing", "ready", "out_for_delivery"].includes(o.status)).length;
    const completedOrders = store.orders.filter((o) => o.status === "completed").length;
    const averageOrderValue = rangedOrders.length > 0 ? Number((revenue / rangedOrders.length).toFixed(2)) : 0;
    const trendMap = /* @__PURE__ */ new Map();
    for (let i = 6; i >= 0; i--) {
      const d = /* @__PURE__ */ new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
      trendMap.set(key, { label, revenue: 0, orders: 0 });
    }
    for (const o of validOrders) {
      const key = o.createdAt.slice(0, 10);
      const entry = trendMap.get(key);
      if (entry) {
        entry.revenue = Number((entry.revenue + o.total).toFixed(2));
        entry.orders += 1;
      }
    }
    const catTotals = /* @__PURE__ */ new Map();
    for (const o of validOrders) {
      for (const item of o.items) {
        const prod = store.products.find((p) => p.id === item.productId);
        const cat = store.categories.find((c) => c.id === prod?.categoryId);
        const catName = cat ? cat.name : "Other";
        const cur = catTotals.get(catName) || { category: catName, revenue: 0, units: 0 };
        cur.revenue = Number((cur.revenue + item.price * item.quantity).toFixed(2));
        cur.units += item.quantity;
        catTotals.set(catName, cur);
      }
    }
    const bestSellers = [...store.products].sort((a, b) => b.salesCount - a.salesCount).slice(0, 6).map((p) => ({
      id: p.id,
      name: p.name,
      chineseName: p.chineseName,
      units: p.salesCount,
      revenue: Number((p.salesCount * p.price).toFixed(2))
    }));
    const payload = {
      metrics: {
        revenue,
        totalOrders,
        pendingOrders,
        completedOrders,
        activeCustomers: store.users.length,
        totalReservations: store.reservations.filter((r) => r.status !== "cancelled").length,
        averageOrderValue
      },
      revenueTrend: Array.from(trendMap.values()),
      categoryPerformance: Array.from(catTotals.values()).sort((a, b) => b.revenue - a.revenue).slice(0, 6),
      bestSellers,
      recentOrders: store.orders.slice(0, 8)
    };
    res.json(payload);
  });
  app2.get("/api/admin/export/orders", requireAdmin, (_req, res) => {
    const store = getStore();
    const header = ["Order #", "Date", "Customer", "Email", "Type", "Status", "Payment", "Subtotal", "Discount", "Tax", "Total"].join(",");
    const rows = store.orders.map(
      (o) => [
        o.orderNumber,
        o.createdAt,
        o.customerName,
        o.customerEmail,
        o.fulfillmentType,
        o.status,
        o.paymentStatus,
        o.subtotal.toFixed(2),
        o.discount.toFixed(2),
        o.tax.toFixed(2),
        o.total.toFixed(2)
      ].map(escapeCsvCell).join(",")
    );
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", 'attachment; filename="su-yan-orders.csv"');
    res.send([header, ...rows].join("\n"));
  });
  app2.post("/api/admin/upload", requireAdmin, (req, res) => {
    const schema = z2.object({
      dataUrl: z2.string().min(20).max(7e6)
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid image payload." });
    const match = /^data:image\/(png|jpeg|jpg|webp);base64,([A-Za-z0-9+/=]+)$/.exec(parsed.data.dataUrl);
    if (!match) {
      return res.status(400).json({ error: "Only PNG, JPG, and WebP images are supported." });
    }
    const ext = match[1] === "jpeg" ? "jpg" : match[1];
    const buf = Buffer.from(match[2], "base64");
    if (buf.length > 5 * 1024 * 1024) {
      return res.status(400).json({ error: "Image must be 5 MB or smaller." });
    }
    const fileName = `dish-${Date.now()}-${crypto2.randomBytes(6).toString("hex")}.${ext}`;
    const targetPath = path2.resolve(UPLOADS_DIR, fileName);
    if (!targetPath.startsWith(path2.resolve(UPLOADS_DIR) + path2.sep)) {
      return res.status(400).json({ error: "Invalid upload destination." });
    }
    fs2.mkdirSync(UPLOADS_DIR, { recursive: true });
    fs2.writeFileSync(targetPath, buf);
    res.status(201).json({ url: `/uploads/${fileName}` });
  });
  const productSchema = z2.object({
    categoryId: z2.string().min(1),
    name: z2.string().trim().min(2).max(120),
    chineseName: z2.string().trim().max(40).default(""),
    description: z2.string().trim().min(6).max(500),
    story: z2.string().trim().max(500).default(""),
    price: z2.number().positive().max(1e4),
    compareAtPrice: z2.number().positive().max(1e4).optional(),
    imageUrl: z2.string().max(400).optional(),
    accentHue: z2.string().regex(/^#[0-9A-Fa-f]{6}$/).default("#3A5A4B"),
    ingredients: z2.array(z2.string().trim().min(1).max(60)).max(20).default([]),
    dietaryTags: z2.array(z2.enum(["Vegetarian", "Vegan", "Gluten-Free", "Shellfish", "Signature", "Seasonal", "Chef Special", "Popular"])).default([]),
    spiceLevel: z2.union([z2.literal(0), z2.literal(1), z2.literal(2), z2.literal(3)]).default(0),
    available: z2.boolean().default(true),
    featured: z2.boolean().default(false),
    prepMinutes: z2.number().int().min(1).max(120).default(15),
    servingNote: z2.string().trim().max(120).default("")
  });
  function isSafeImageUrl(url) {
    if (!url) return true;
    return url.startsWith("/uploads/") || url.startsWith("/src/assets/images/") || url.startsWith("https://");
  }
  app2.get("/api/admin/products", requireAdmin, (_req, res) => {
    res.json(getStore().products);
  });
  app2.post("/api/admin/products", requireAdmin, (req, res) => {
    const parsed = productSchema.safeParse(req.body);
    if (!parsed.success || !isSafeImageUrl(parsed.data.imageUrl)) {
      return res.status(400).json({ error: "Invalid dish fields or image URL." });
    }
    const store = getStore();
    const newProduct = {
      id: `dish-${crypto2.randomUUID().slice(0, 8)}`,
      ...parsed.data,
      customizations: [],
      salesCount: 0
    };
    store.products.unshift(newProduct);
    saveStore(store);
    res.status(201).json(newProduct);
  });
  app2.put("/api/admin/products/:id", requireAdmin, (req, res) => {
    const parsed = productSchema.partial().safeParse(req.body);
    if (!parsed.success || !isSafeImageUrl(parsed.data.imageUrl)) {
      return res.status(400).json({ error: "Invalid dish update payload." });
    }
    const store = getStore();
    const prod = store.products.find((p) => p.id === req.params.id);
    if (!prod) return res.status(404).json({ error: "Dish not found." });
    Object.assign(prod, parsed.data);
    saveStore(store);
    res.json(prod);
  });
  app2.delete("/api/admin/products/:id", requireAdmin, (req, res) => {
    const store = getStore();
    const idx = store.products.findIndex((p) => p.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: "Dish not found." });
    store.products.splice(idx, 1);
    saveStore(store);
    res.json({ deleted: true });
  });
  app2.get("/api/admin/orders", requireAdmin, (_req, res) => {
    res.json(getStore().orders);
  });
  app2.patch("/api/admin/orders/:id", requireAdmin, (req, res) => {
    const schema = z2.object({
      status: z2.enum(["pending", "preparing", "ready", "out_for_delivery", "completed", "cancelled"]).optional(),
      paymentStatus: z2.enum(["paid", "pending", "refunded"]).optional(),
      priority: z2.enum(["normal", "rush"]).optional(),
      assignedDriver: z2.string().trim().max(80).optional(),
      kitchenNotes: z2.string().trim().max(240).optional()
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid order update." });
    const store = getStore();
    const order = store.orders.find((o) => o.id === req.params.id);
    if (!order) return res.status(404).json({ error: "Order not found." });
    if (parsed.data.status) {
      order.status = parsed.data.status;
      if (parsed.data.status === "preparing" && !order.prepStartedAt) {
        order.prepStartedAt = (/* @__PURE__ */ new Date()).toISOString();
      }
      if (parsed.data.status === "ready" && !order.readyAt) {
        order.readyAt = (/* @__PURE__ */ new Date()).toISOString();
      }
      if (parsed.data.status === "cancelled") {
        pushNotification("order", `Order ${order.orderNumber} cancelled`, `Customer: ${order.customerName}`, "orders");
      }
    }
    if (parsed.data.paymentStatus) {
      order.paymentStatus = parsed.data.paymentStatus;
      if (parsed.data.paymentStatus === "refunded") {
        pushNotification("refund", `Refund issued: ${order.orderNumber}`, `$${order.total.toFixed(2)} refunded to ${order.customerName}`, "refunds");
      }
    }
    if (parsed.data.priority !== void 0) order.priority = parsed.data.priority;
    if (parsed.data.assignedDriver !== void 0) order.assignedDriver = parsed.data.assignedDriver;
    if (parsed.data.kitchenNotes !== void 0) order.kitchenNotes = parsed.data.kitchenNotes;
    order.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
    pushAuditLog(req, "UPDATE", "Order", `Order ${order.orderNumber} \u2192 ${order.status} / ${order.paymentStatus}`);
    saveStore(store);
    res.json(order);
  });
  app2.get("/api/admin/customers", requireAdmin, (_req, res) => {
    const store = getStore();
    const customers = store.users.map((u) => {
      const custOrders = store.orders.filter(
        (o) => o.userId === u.id || o.customerEmail.toLowerCase() === u.email.toLowerCase()
      );
      const totalSpent = Number(
        custOrders.filter((o) => o.status !== "cancelled").reduce((s, o) => s + o.total, 0).toFixed(2)
      );
      return {
        ...sanitizeUser(u),
        orderCount: custOrders.length,
        totalSpent
      };
    });
    res.json(customers);
  });
  app2.get("/api/admin/reservations", requireAdmin, (_req, res) => {
    const store = getStore();
    res.json({ reservations: store.reservations, tables: store.tables });
  });
  app2.patch("/api/admin/reservations/:id", requireAdmin, (req, res) => {
    const schema = z2.object({
      status: z2.enum(["confirmed", "seated", "completed", "cancelled"]).optional(),
      tableId: z2.string().max(40).optional()
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid reservation update." });
    const store = getStore();
    const reservation = store.reservations.find((r) => r.id === req.params.id);
    if (!reservation) return res.status(404).json({ error: "Reservation not found." });
    if (parsed.data.status) reservation.status = parsed.data.status;
    if (parsed.data.tableId !== void 0) reservation.tableId = parsed.data.tableId;
    saveStore(store);
    res.json(reservation);
  });
  app2.patch("/api/admin/tables/:id", requireAdmin, (req, res) => {
    const schema = z2.object({
      status: z2.enum(["available", "reserved", "occupied"])
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid table status." });
    const store = getStore();
    const tbl = store.tables.find((t) => t.id === req.params.id);
    if (!tbl) return res.status(404).json({ error: "Table not found." });
    tbl.status = parsed.data.status;
    saveStore(store);
    res.json(tbl);
  });
  app2.get("/api/admin/marketing", requireAdmin, (_req, res) => {
    const store = getStore();
    res.json({ coupons: store.coupons, banners: store.banners });
  });
  app2.post("/api/admin/coupons", requireAdmin, (req, res) => {
    const schema = z2.object({
      code: z2.string().trim().min(3).max(24).regex(/^[A-Za-z0-9_-]+$/),
      description: z2.string().trim().min(4).max(160),
      discountType: z2.enum(["percent", "fixed"]),
      value: z2.number().positive().max(500),
      minOrder: z2.number().nonnegative().max(1e4),
      expiresAt: z2.string().regex(/^\d{4}-\d{2}-\d{2}$/)
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid coupon details." });
    const store = getStore();
    const codeUpper = parsed.data.code.toUpperCase();
    if (store.coupons.some((c) => c.code.toUpperCase() === codeUpper)) {
      return res.status(409).json({ error: "Coupon code already exists." });
    }
    const coupon = {
      id: `cpn-${crypto2.randomUUID().slice(0, 6)}`,
      ...parsed.data,
      code: codeUpper,
      active: true,
      usageCount: 0
    };
    store.coupons.unshift(coupon);
    saveStore(store);
    res.status(201).json(coupon);
  });
  app2.patch("/api/admin/coupons/:id", requireAdmin, (req, res) => {
    const schema = z2.object({ active: z2.boolean() });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid coupon status." });
    const store = getStore();
    const coupon = store.coupons.find((c) => c.id === req.params.id);
    if (!coupon) return res.status(404).json({ error: "Coupon not found." });
    coupon.active = parsed.data.active;
    saveStore(store);
    res.json(coupon);
  });
  app2.delete("/api/admin/coupons/:id", requireAdmin, (req, res) => {
    const store = getStore();
    store.coupons = store.coupons.filter((c) => c.id !== req.params.id);
    saveStore(store);
    res.json({ deleted: true });
  });
  app2.put("/api/admin/banners/:id", requireAdmin, (req, res) => {
    const schema = z2.object({
      title: z2.string().trim().min(3).max(120),
      subtitle: z2.string().trim().max(240),
      code: z2.string().trim().max(24).optional(),
      active: z2.boolean()
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid banner details." });
    const store = getStore();
    const banner = store.banners.find((b) => b.id === req.params.id);
    if (!banner) return res.status(404).json({ error: "Banner not found." });
    Object.assign(banner, parsed.data);
    saveStore(store);
    res.json(banner);
  });
  app2.put("/api/admin/settings", requireAdmin, (req, res) => {
    const schema = z2.object({
      name: z2.string().trim().min(1).max(80),
      chineseName: z2.string().trim().max(20),
      tagline: z2.string().trim().max(140),
      email: z2.string().trim().email().max(120),
      phone: z2.string().trim().max(40),
      address: z2.string().trim().max(160),
      city: z2.string().trim().max(100),
      currency: z2.string().trim().min(3).max(5),
      currencySymbol: z2.string().trim().min(1).max(3),
      taxRate: z2.number().min(0).max(0.35),
      deliveryFee: z2.number().min(0).max(100),
      freeDeliveryThreshold: z2.number().min(0).max(1e3),
      deliveryEnabled: z2.boolean(),
      pickupEnabled: z2.boolean(),
      reservationsEnabled: z2.boolean(),
      openingHours: z2.array(z2.object({ day: z2.string().max(60), hours: z2.string().max(120) })).max(10),
      autoStockAvailability: z2.boolean().optional(),
      loyaltyPointsPerDollar: z2.number().min(0).max(50).optional(),
      paymentMethods: z2.object({ card: z2.boolean(), applePay: z2.boolean(), payAtPickup: z2.boolean() }).optional()
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid restaurant settings." });
    const store = getStore();
    store.settings = { ...store.settings, ...parsed.data };
    pushAuditLog(req, "UPDATE", "Settings", "Updated restaurant configuration & operational rules");
    saveStore(store);
    res.json(store.settings);
  });
  registerEnterpriseRoutes(app2, { requireAdmin, hashPassword, escapeCsvCell });
  return app2;
}
var app = createApp();
async function startServer() {
  const isProd = process.env.NODE_ENV === "production";
  if (isProd) {
    const distDir = path2.resolve(process.cwd(), "dist");
    app.use(express.static(distDir));
    app.get("*", (req, res) => {
      if (req.path.startsWith("/api/")) return res.status(404).json({ error: "API route not found." });
      res.sendFile(path2.join(distDir, "index.html"));
    });
  } else {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`S\xF9 Y\xE1n platform listening on http://localhost:${PORT}`);
  });
}
var isMainModule = typeof process !== "undefined" && Array.isArray(process.argv) && Boolean(process.argv[1]) && (process.argv[1].endsWith("server.ts") || process.argv[1].endsWith("server.js"));
if (!IS_VERCEL2 && isMainModule) {
  startServer().catch((err) => {
    console.error("Failed to start server:", err);
    process.exit(1);
  });
}
var server_default = app;
export {
  app,
  server_default as default,
  startServer
};
