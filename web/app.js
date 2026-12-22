/**
 * Sahi Mandi - Core Web Application Logic
 * Integrates:
 * - Graph Data Structure with Handcrafted Dijkstra's Algorithm
 * - Handcrafted QuickSort & MergeSort with Step Counters
 * - Handcrafted Top-K Min-Heap
 * - Handcrafted Binary Search Tree (BST) with Pruned Range Query
 * - 0/1 Knapsack Dynamic Programming Optimizer
 * - Multi-lingual i18n Controller
 * - Interactive Guided Tour
 * - Interactive SVG Road Network Graph
 */

// ==========================================
// 1. DATASETS (MAHARASHTRA APMC NETWORK)
// ==========================================

const BENCHMARK_META = {
    mode: "benchmark",
    label: "BENCHMARK • DEC 2026",
    sourceShort: "GoI MSP 2026–27 & Spot Freight",
    arrivalDate: "Dec 2026",
    matchedLiveCount: 0,
    dieselBaseline: 98.50,
    storageKeyApi: "sahi_mandi_datagov_key",
    storageKeyLogistics: "sahi_mandi_logistics_cfg"
};

const LOGISTICS_CONFIG = {
    dieselPricePerLitre: 98.50,
    customRatePerKm: null,
    includeBackhaul: true,
    includeTolls: true,
    includeAdatHandling: true,
    includeBuyerCess: false
};

const CROPS = {
    ONION: {
        id: "ONION",
        name: "Nashik Red Onion",
        category: "PERISHABLE",
        basePrice: 2075.0,
        msp2026: null,
        adatPct: 0.04,
        hamaliPerQtl: 3.40,
        tolaiPerQtl: 2.70,
        shelfLife: 35,
        spoilageRatePerHour: 0.0008,
        icon: "🧅"
    },
    TOMATO: {
        id: "TOMATO",
        name: "Hybrid Tomato",
        category: "PERISHABLE",
        basePrice: 1350.0,
        msp2026: null,
        adatPct: 0.06,
        hamaliPerQtl: 3.40,
        tolaiPerQtl: 2.70,
        shelfLife: 6,
        spoilageRatePerHour: 0.0035,
        icon: "🍅"
    },
    POTATO: {
        id: "POTATO",
        name: "Jyoti Potato",
        category: "PERISHABLE",
        basePrice: 1150.0,
        msp2026: null,
        adatPct: 0.06,
        hamaliPerQtl: 3.40,
        tolaiPerQtl: 2.70,
        shelfLife: 60,
        spoilageRatePerHour: 0.0005,
        icon: "🥔"
    },
    SOYBEAN: {
        id: "SOYBEAN",
        name: "Yellow Soybean",
        category: "GRAIN",
        basePrice: 5708.0,
        msp2026: 5708.0,
        adatPct: 0.03,
        hamaliPerQtl: 3.40,
        tolaiPerQtl: 2.70,
        shelfLife: 240,
        bagCost: 45.0,
        icon: "🌱"
    },
    WHEAT: {
        id: "WHEAT",
        name: "Lokwan Sharbati Wheat",
        category: "GRAIN",
        basePrice: 2585.0,
        msp2026: 2585.0,
        adatPct: 0.03,
        hamaliPerQtl: 3.40,
        tolaiPerQtl: 2.70,
        shelfLife: 365,
        bagCost: 40.0,
        icon: "🌾"
    },
    COTTON: {
        id: "COTTON",
        name: "Medium Staple Cotton",
        category: "GRAIN",
        basePrice: 8267.0,
        msp2026: 8267.0,
        adatPct: 0.03,
        hamaliPerQtl: 3.40,
        tolaiPerQtl: 2.70,
        shelfLife: 180,
        bagCost: 60.0,
        icon: "☁️"
    }
};

const MANDIS = {
    // --- 1. DELHI (NCR) ---
    MND_DEL: { id: "MND_DEL", name: "Azadpur APMC (Delhi)", district: "North Delhi", state: "Delhi", lat: 28.7135, lng: 77.1767, cess: 0.010, isNationalHub: true, tagline: "Asia's Largest Fruit & Vegetable Terminal", prices: { ONION: 2950, TOMATO: 1875, POTATO: 940, SOYBEAN: 5850, WHEAT: 2850, COTTON: 8300 } },
    MND_GHA: { id: "MND_GHA", name: "Ghazipur APMC (Delhi)", district: "East Delhi", state: "Delhi", lat: 28.6253, lng: 77.3298, cess: 0.010, isNationalHub: false, tagline: "NCR East Wholesale Terminal", prices: { ONION: 2920, TOMATO: 2180, POTATO: 1730, SOYBEAN: 5080, WHEAT: 2530, COTTON: 7450 } },
    MND_OBL: { id: "MND_OBL", name: "Okhla APMC (Delhi)", district: "South Delhi", state: "Delhi", lat: 28.5355, lng: 77.2711, cess: 0.010, isNationalHub: false, tagline: "South NCR Perishable Market", prices: { ONION: 2940, TOMATO: 2210, POTATO: 1740, SOYBEAN: 5070, WHEAT: 2540, COTTON: 7460 } },

    // --- 2. PUNJAB ---
    MND_KHA: { id: "MND_KHA", name: "Khanna APMC (Punjab)", district: "Ludhiana", state: "Punjab", lat: 30.7046, lng: 76.2163, cess: 0.020, isNationalHub: true, tagline: "Asia's Largest Grain Market (Grand Trunk Road)", prices: { ONION: 2650, TOMATO: 1850, POTATO: 1600, SOYBEAN: 5120, WHEAT: 2680, COTTON: 7700 } },
    MND_LUD: { id: "MND_LUD", name: "Ludhiana APMC", district: "Ludhiana", state: "Punjab", lat: 30.9010, lng: 75.8573, cess: 0.018, isNationalHub: false, tagline: "Central Punjab Grain & Produce Hub", prices: { ONION: 2640, TOMATO: 1840, POTATO: 1590, SOYBEAN: 5100, WHEAT: 2670, COTTON: 7680 } },
    MND_ASR: { id: "MND_ASR", name: "Amritsar APMC (Bhagtanwala)", district: "Amritsar", state: "Punjab", lat: 31.6340, lng: 74.8723, cess: 0.018, isNationalHub: false, tagline: "Majha Basmati & Wheat Exchange", prices: { ONION: 2660, TOMATO: 1860, POTATO: 1610, SOYBEAN: 5090, WHEAT: 2690, COTTON: 7650 } },
    MND_JAL_PB: { id: "MND_JAL_PB", name: "Jalandhar APMC (Maksudan)", district: "Jalandhar", state: "Punjab", lat: 31.3260, lng: 75.5762, cess: 0.018, isNationalHub: false, tagline: "Doaba Potato Capital of Punjab", prices: { ONION: 2620, TOMATO: 1830, POTATO: 1530, SOYBEAN: 5080, WHEAT: 2660, COTTON: 7620 } },
    MND_BTI: { id: "MND_BTI", name: "Bathinda APMC", district: "Bathinda", state: "Punjab", lat: 30.2110, lng: 74.9455, cess: 0.018, isNationalHub: false, tagline: "Malwa Cotton & Grain Terminal", prices: { ONION: 2630, TOMATO: 1820, POTATO: 1570, SOYBEAN: 5130, WHEAT: 2650, COTTON: 7820 } },

    // --- 3. HARYANA ---
    MND_KARN: { id: "MND_KARN", name: "Karnal APMC", district: "Karnal", state: "Haryana", lat: 29.6857, lng: 76.9905, cess: 0.018, isNationalHub: false, tagline: "Basmati Rice & Wheat Granary of India", prices: { ONION: 2610, TOMATO: 1820, POTATO: 1580, SOYBEAN: 5110, WHEAT: 2640, COTTON: 7650 } },
    MND_AMB: { id: "MND_AMB", name: "Ambala APMC", district: "Ambala", state: "Haryana", lat: 30.3782, lng: 76.7767, cess: 0.018, isNationalHub: false, tagline: "North Haryana Agricultural Junction", prices: { ONION: 2630, TOMATO: 1840, POTATO: 1590, SOYBEAN: 5100, WHEAT: 2630, COTTON: 7640 } },
    MND_SIR: { id: "MND_SIR", name: "Sirsa APMC", district: "Sirsa", state: "Haryana", lat: 29.5349, lng: 75.0298, cess: 0.018, isNationalHub: false, tagline: "Western Haryana Cotton & Mustard Hub", prices: { ONION: 2600, TOMATO: 1810, POTATO: 1560, SOYBEAN: 5090, WHEAT: 2620, COTTON: 7840 } },
    MND_HIS: { id: "MND_HIS", name: "Hisar APMC", district: "Hisar", state: "Haryana", lat: 29.1492, lng: 75.7217, cess: 0.018, isNationalHub: false, tagline: "Cotton, Mustard & Bajra Exchange", prices: { ONION: 2620, TOMATO: 1830, POTATO: 1570, SOYBEAN: 5100, WHEAT: 2610, COTTON: 7800 } },
    MND_ROH: { id: "MND_ROH", name: "Rohtak APMC", district: "Rohtak", state: "Haryana", lat: 28.8955, lng: 76.6066, cess: 0.018, isNationalHub: false, tagline: "Heart of Haryana Grain & Dairy Market", prices: { ONION: 2630, TOMATO: 1840, POTATO: 1570, SOYBEAN: 5110, WHEAT: 2630, COTTON: 7780 } },

    // --- 4. CHANDIGARH ---
    MND_CHD: { id: "MND_CHD", name: "Chandigarh APMC (Sector 26)", district: "Chandigarh", state: "Chandigarh", lat: 30.7333, lng: 76.7794, cess: 0.015, isNationalHub: false, tagline: "Tricity Regional Wholesale Market", prices: { ONION: 2710, TOMATO: 1910, POTATO: 1640, SOYBEAN: 5110, WHEAT: 2620, COTTON: 7590 } },

    // --- 5. HIMACHAL PRADESH ---
    MND_SHI: { id: "MND_SHI", name: "Shimla APMC (Dhalli)", district: "Shimla", state: "Himachal Pradesh", lat: 31.1048, lng: 77.1734, cess: 0.012, isNationalHub: true, tagline: "Apple Capital of India & Hill Produce Terminal", prices: { ONION: 3020, TOMATO: 2280, POTATO: 1790, SOYBEAN: 4980, WHEAT: 2520, COTTON: 7200 } },
    MND_SOL_HP: { id: "MND_SOL_HP", name: "Solan APMC", district: "Solan", state: "Himachal Pradesh", lat: 30.9045, lng: 77.0967, cess: 0.012, isNationalHub: false, tagline: "Mushroom City & Off-Season Tomato Terminal", prices: { ONION: 2950, TOMATO: 2240, POTATO: 1750, SOYBEAN: 5000, WHEAT: 2540, COTTON: 7250 } },
    MND_KUL: { id: "MND_KUL", name: "Kullu APMC (Bajaura)", district: "Kullu", state: "Himachal Pradesh", lat: 31.9579, lng: 77.1095, cess: 0.012, isNationalHub: false, tagline: "Valley Fruit, Plum & Apple Exchange", prices: { ONION: 3080, TOMATO: 2310, POTATO: 1820, SOYBEAN: 4940, WHEAT: 2500, COTTON: 7150 } },

    // --- 6. JAMMU & KASHMIR ---
    MND_SOP: { id: "MND_SOP", name: "Sopore Fruit Mandi (J&K)", district: "Baramulla", state: "Jammu and Kashmir", lat: 34.2981, lng: 74.4716, cess: 0.012, isNationalHub: true, tagline: "Asia's 2nd Largest Apple & Fruit Market", prices: { ONION: 3150, TOMATO: 2380, POTATO: 1850, SOYBEAN: 4910, WHEAT: 2510, COTTON: 7100 } },
    MND_SRI: { id: "MND_SRI", name: "Srinagar APMC (Parimpora)", district: "Srinagar", state: "Jammu and Kashmir", lat: 34.0837, lng: 74.7973, cess: 0.012, isNationalHub: false, tagline: "Kashmir Valley Central Wholesale Yard", prices: { ONION: 3120, TOMATO: 2360, POTATO: 1840, SOYBEAN: 4920, WHEAT: 2520, COTTON: 7120 } },
    MND_JAM: { id: "MND_JAM", name: "Jammu APMC (Narwal Mandi)", district: "Jammu", state: "Jammu and Kashmir", lat: 32.7266, lng: 74.8570, cess: 0.014, isNationalHub: false, tagline: "Winter Capital Agro & Basmati Terminal", prices: { ONION: 2980, TOMATO: 2210, POTATO: 1760, SOYBEAN: 5010, WHEAT: 2580, COTTON: 7300 } },

    // --- 7. UTTARAKHAND ---
    MND_HAL: { id: "MND_HAL", name: "Haldwani APMC (Uttarakhand)", district: "Nainital", state: "Uttarakhand", lat: 29.2183, lng: 79.5130, cess: 0.014, isNationalHub: true, tagline: "Gateway to Kumaon Hills Fruit & Grain Terminal", prices: { ONION: 2880, TOMATO: 2090, POTATO: 1690, SOYBEAN: 5040, WHEAT: 2580, COTTON: 7390 } },
    MND_DDN: { id: "MND_DDN", name: "Dehradun APMC (Niranjanpur)", district: "Dehradun", state: "Uttarakhand", lat: 30.3165, lng: 78.0322, cess: 0.014, isNationalHub: false, tagline: "Garhwal Basin Basmati & Litchi Hub", prices: { ONION: 2890, TOMATO: 2120, POTATO: 1710, SOYBEAN: 5030, WHEAT: 2590, COTTON: 7380 } },

    // --- 8. UTTAR PRADESH ---
    MND_KAN: { id: "MND_KAN", name: "Kanpur APMC (Kalyanpur)", district: "Kanpur Nagar", state: "Uttar Pradesh", lat: 26.4913, lng: 80.2818, cess: 0.015, isNationalHub: true, tagline: "Northern Commercial Hub & Grain Terminal", prices: { ONION: 2620, TOMATO: 1880, POTATO: 1540, SOYBEAN: 5040, WHEAT: 2580, COTTON: 7480 } },
    MND_VAR: { id: "MND_VAR", name: "Varanasi APMC (Chandpur)", district: "Varanasi", state: "Uttar Pradesh", lat: 25.3176, lng: 82.9739, cess: 0.014, isNationalHub: false, tagline: "Purvanchal Agricultural Gateway", prices: { ONION: 2680, TOMATO: 1910, POTATO: 1580, SOYBEAN: 4990, WHEAT: 2520, COTTON: 7350 } },
    MND_AGR: { id: "MND_AGR", name: "Agra APMC", district: "Agra", state: "Uttar Pradesh", lat: 27.1767, lng: 78.0081, cess: 0.015, isNationalHub: false, tagline: "Potato & Mustard Major Terminal", prices: { ONION: 2480, TOMATO: 1520, POTATO: 550, SOYBEAN: 5750, WHEAT: 3200, COTTON: 8280 } },
    MND_LKO: { id: "MND_LKO", name: "Lucknow APMC (Dubagga)", district: "Lucknow", state: "Uttar Pradesh", lat: 26.8467, lng: 80.9462, cess: 0.015, isNationalHub: true, tagline: "State Capital Mega Fruit & Vegetable Yard", prices: { ONION: 2720, TOMATO: 1950, POTATO: 1570, SOYBEAN: 5070, WHEAT: 2570, COTTON: 7420 } },
    MND_ALI: { id: "MND_ALI", name: "Aligarh APMC", district: "Aligarh", state: "Uttar Pradesh", lat: 27.8974, lng: 78.0880, cess: 0.015, isNationalHub: false, tagline: "Western UP Grain & Pulse Hub", prices: { ONION: 2650, TOMATO: 1870, POTATO: 1520, SOYBEAN: 5060, WHEAT: 2580, COTTON: 7520 } },
    MND_MEE: { id: "MND_MEE", name: "Meerut APMC", district: "Meerut", state: "Uttar Pradesh", lat: 28.9845, lng: 77.7064, cess: 0.015, isNationalHub: false, tagline: "Sugar & Fresh Veg Terminal", prices: { ONION: 2690, TOMATO: 1920, POTATO: 1560, SOYBEAN: 5080, WHEAT: 2590, COTTON: 7540 } },
    MND_BAR: { id: "MND_BAR", name: "Bareilly APMC", district: "Bareilly", state: "Uttar Pradesh", lat: 28.3670, lng: 79.4304, cess: 0.015, isNationalHub: false, tagline: "Rohilkhand Agricultural Exchange", prices: { ONION: 2670, TOMATO: 1890, POTATO: 1540, SOYBEAN: 5050, WHEAT: 2570, COTTON: 7460 } },
    MND_GOR: { id: "MND_GOR", name: "Gorakhpur APMC", district: "Gorakhpur", state: "Uttar Pradesh", lat: 26.7606, lng: 83.3732, cess: 0.014, isNationalHub: false, tagline: "Terai Agricultural Gateway", prices: { ONION: 2700, TOMATO: 1940, POTATO: 1590, SOYBEAN: 4980, WHEAT: 2530, COTTON: 7340 } },
    MND_PRY: { id: "MND_PRY", name: "Prayagraj APMC (Mundera)", district: "Prayagraj", state: "Uttar Pradesh", lat: 25.4358, lng: 81.8463, cess: 0.015, isNationalHub: false, tagline: "Sangam Basin Agro Terminal", prices: { ONION: 2670, TOMATO: 1900, POTATO: 1550, SOYBEAN: 5020, WHEAT: 2550, COTTON: 7400 } },

    // --- 9. RAJASTHAN ---
    MND_JAI: { id: "MND_JAI", name: "Jaipur APMC (Muhana Mandi)", district: "Jaipur", state: "Rajasthan", lat: 26.7937, lng: 75.7656, cess: 0.016, isNationalHub: true, tagline: "Rajasthan's Premier Modern Fruits & Grains Terminal", prices: { ONION: 2720, TOMATO: 1940, POTATO: 1620, SOYBEAN: 5120, WHEAT: 2530, COTTON: 7600 } },
    MND_KOT: { id: "MND_KOT", name: "Kota APMC (Bhamashah)", district: "Kota", state: "Rajasthan", lat: 25.1760, lng: 75.8648, cess: 0.015, isNationalHub: false, tagline: "Hadoti Mega Grain & Soybean Market", prices: { ONION: 2550, TOMATO: 1820, POTATO: 1500, SOYBEAN: 5240, WHEAT: 2560, COTTON: 7520 } },
    MND_JOD: { id: "MND_JOD", name: "Jodhpur APMC (Bhagat Ki Kothi)", district: "Jodhpur", state: "Rajasthan", lat: 26.2389, lng: 73.0243, cess: 0.016, isNationalHub: false, tagline: "Marwar Chili, Cumin & Pulse Yard", prices: { ONION: 2730, TOMATO: 1910, POTATO: 1630, SOYBEAN: 5100, WHEAT: 2520, COTTON: 7640 } },
    MND_BIK: { id: "MND_BIK", name: "Bikaner APMC (Karni Nagar)", district: "Bikaner", state: "Rajasthan", lat: 28.0229, lng: 73.3119, cess: 0.016, isNationalHub: false, tagline: "Groundnut & Moth Dal Capital", prices: { ONION: 2740, TOMATO: 1890, POTATO: 1620, SOYBEAN: 5080, WHEAT: 2510, COTTON: 7690 } },
    MND_SGN: { id: "MND_SGN", name: "Sri Ganganagar APMC", district: "Sri Ganganagar", state: "Rajasthan", lat: 29.9038, lng: 73.8772, cess: 0.018, isNationalHub: true, tagline: "Food Basket of Rajasthan - Wheat, Kinnow & Cotton", prices: { ONION: 2630, TOMATO: 1810, POTATO: 1550, SOYBEAN: 5120, WHEAT: 2650, COTTON: 7860 } },
    MND_ALW: { id: "MND_ALW", name: "Alwar APMC", district: "Alwar", state: "Rajasthan", lat: 27.5530, lng: 76.6346, cess: 0.016, isNationalHub: false, tagline: "Mustard & Red Onion Exchange", prices: { ONION: 2690, TOMATO: 1880, POTATO: 1580, SOYBEAN: 5090, WHEAT: 2540, COTTON: 7610 } },

    // --- 10. GUJARAT ---
    MND_GON: { id: "MND_GON", name: "Gondal APMC (Gujarat)", district: "Rajkot", state: "Gujarat", lat: 21.9619, lng: 70.7923, cess: 0.012, isNationalHub: true, tagline: "Saurashtra Groundnut & Chili Mandi", prices: { ONION: 2700, TOMATO: 1800, POTATO: 1550, SOYBEAN: 5080, WHEAT: 2460, COTTON: 7850 } },
    MND_UNJ: { id: "MND_UNJ", name: "Unjha APMC (Gujarat)", district: "Mehsana", state: "Gujarat", lat: 23.8037, lng: 72.3922, cess: 0.010, isNationalHub: true, tagline: "Asia's Largest Cumin & Fennel Spice Terminal", prices: { ONION: 2740, TOMATO: 1830, POTATO: 1560, SOYBEAN: 5110, WHEAT: 2490, COTTON: 7780 } },
    MND_MAH: { id: "MND_MAH", name: "Mahuva APMC (Gujarat)", district: "Bhavnagar", state: "Gujarat", lat: 21.0914, lng: 71.7618, cess: 0.012, isNationalHub: true, tagline: "Asia's Onion Dehydration & Garlic Capital", prices: { ONION: 2760, TOMATO: 1810, POTATO: 1540, SOYBEAN: 5050, WHEAT: 2450, COTTON: 7810 } },
    MND_AHM_GJ: { id: "MND_AHM_GJ", name: "Ahmedabad APMC (Jamalpur)", district: "Ahmedabad", state: "Gujarat", lat: 23.0225, lng: 72.5714, cess: 0.012, isNationalHub: false, tagline: "Mega Metropolitan Wholesale Hub", prices: { ONION: 2780, TOMATO: 1890, POTATO: 1590, SOYBEAN: 5120, WHEAT: 2510, COTTON: 7740 } },
    MND_RJK: { id: "MND_RJK", name: "Rajkot APMC (Bedi Mandi)", district: "Rajkot", state: "Gujarat", lat: 22.3039, lng: 70.8022, cess: 0.012, isNationalHub: false, tagline: "Central Saurashtra Cotton & Oilseed Exchange", prices: { ONION: 2710, TOMATO: 1820, POTATO: 1540, SOYBEAN: 5090, WHEAT: 2470, COTTON: 7830 } },
    MND_SUR: { id: "MND_SUR", name: "Surat APMC", district: "Surat", state: "Gujarat", lat: 21.1702, lng: 72.8311, cess: 0.012, isNationalHub: false, tagline: "South Gujarat Agro Terminal", prices: { ONION: 2790, TOMATO: 1920, POTATO: 1610, SOYBEAN: 5070, WHEAT: 2480, COTTON: 7680 } },

    // --- 11. GOA ---
    MND_MAR: { id: "MND_MAR", name: "Margao APMC (Goa)", district: "South Goa", state: "Goa", lat: 15.2832, lng: 73.9862, cess: 0.012, isNationalHub: false, tagline: "Coastal Fruit, Spices & Wholesale Market", prices: { ONION: 2950, TOMATO: 2150, POTATO: 1780, SOYBEAN: 4940, WHEAT: 2510, COTTON: 7250 } },
    MND_MAP: { id: "MND_MAP", name: "Mapusa APMC (Goa)", district: "North Goa", state: "Goa", lat: 15.5937, lng: 73.8142, cess: 0.012, isNationalHub: false, tagline: "North Goa Traditional Commercial Yard", prices: { ONION: 2970, TOMATO: 2180, POTATO: 1790, SOYBEAN: 4930, WHEAT: 2520, COTTON: 7240 } },

    // --- 12. MAHARASHTRA ---
    MND_PUN: { id: "MND_PUN", name: "Pune APMC (Gultekdi)", district: "Pune", state: "Maharashtra", lat: 18.4988, lng: 73.8647, cess: 0.010, isNationalHub: false, tagline: "Western Maharashtra Agro-Gateway", prices: { ONION: 2950, TOMATO: 1480, POTATO: 1750, SOYBEAN: 5780, WHEAT: 2760, COTTON: 8250 } },
    MND_LAS: { id: "MND_LAS", name: "Lasalgaon APMC", district: "Nashik", state: "Maharashtra", lat: 20.1472, lng: 74.2256, cess: 0.010, isNationalHub: true, tagline: "Asia's Largest Onion Market", prices: { ONION: 2075, TOMATO: 1320, POTATO: 1380, SOYBEAN: 5720, WHEAT: 2640, COTTON: 8267 } },
    MND_NSK: { id: "MND_NSK", name: "Nashik APMC", district: "Nashik", state: "Maharashtra", lat: 19.9975, lng: 73.7898, cess: 0.010, isNationalHub: false, tagline: "Grape & Fresh Veg Corridor", prices: { ONION: 1980, TOMATO: 1420, POTATO: 1450, SOYBEAN: 5708, WHEAT: 2660, COTTON: 8267 } },
    MND_AHM: { id: "MND_AHM", name: "Ahmednagar APMC", district: "Ahmednagar", state: "Maharashtra", lat: 19.0952, lng: 74.7480, cess: 0.013, isNationalHub: false, tagline: "Sugar & Grain Exchange", prices: { ONION: 2520, TOMATO: 1810, POTATO: 1510, SOYBEAN: 4960, WHEAT: 2420, COTTON: 7380 } },
    MND_KOL: { id: "MND_KOL", name: "Kolhapur APMC", district: "Kolhapur", state: "Maharashtra", lat: 16.7050, lng: 74.2433, cess: 0.015, isNationalHub: false, tagline: "Jaggery & South MH Market", prices: { ONION: 2420, TOMATO: 1900, POTATO: 1580, SOYBEAN: 5050, WHEAT: 2440, COTTON: 7180 } },
    MND_SOL: { id: "MND_SOL", name: "Solapur APMC", district: "Solapur", state: "Maharashtra", lat: 17.6599, lng: 75.9064, cess: 0.013, isNationalHub: false, tagline: "Pomegranate & Cotton Terminal", prices: { ONION: 2580, TOMATO: 1820, POTATO: 1500, SOYBEAN: 4980, WHEAT: 2390, COTTON: 7420 } },
    MND_JAL: { id: "MND_JAL", name: "Jalgaon APMC", district: "Jalgaon", state: "Maharashtra", lat: 21.0077, lng: 75.5626, cess: 0.012, isNationalHub: false, tagline: "Banana & Khandesh Pulse Capital", prices: { ONION: 2460, TOMATO: 1750, POTATO: 1490, SOYBEAN: 4940, WHEAT: 2400, COTTON: 7500 } },
    MND_LAT: { id: "MND_LAT", name: "Latur APMC", district: "Latur", state: "Maharashtra", lat: 18.4088, lng: 76.5604, cess: 0.014, isNationalHub: false, tagline: "Marathwada Soybean & Dal Hub", prices: { ONION: 2390, TOMATO: 1790, POTATO: 1470, SOYBEAN: 5150, WHEAT: 2430, COTTON: 7300 } },
    MND_VAS: { id: "MND_VAS", name: "Vashi APMC (Navi Mumbai)", district: "Thane", state: "Maharashtra", lat: 19.0760, lng: 72.9986, cess: 0.018, isNationalHub: true, tagline: "Metropolitan Wholesale Terminal", prices: { ONION: 2820, TOMATO: 2150, POTATO: 1720, SOYBEAN: 5080, WHEAT: 2520, COTTON: 7450 } },
    MND_NAG: { id: "MND_NAG", name: "Nagpur APMC (Kalamna)", district: "Nagpur", state: "Maharashtra", lat: 21.1718, lng: 79.1415, cess: 0.015, isNationalHub: false, tagline: "Central India Orange & Cotton Mandi", prices: { ONION: 2350, TOMATO: 1800, POTATO: 1520, SOYBEAN: 5020, WHEAT: 2410, COTTON: 7600 } },
    MND_AUR: { id: "MND_AUR", name: "Chhatrapati Sambhajinagar APMC", district: "Chhatrapati Sambhajinagar", state: "Maharashtra", lat: 19.8762, lng: 75.3433, cess: 0.014, isNationalHub: false, tagline: "Marathwada Central Agro Exchange", prices: { ONION: 2490, TOMATO: 1820, POTATO: 1510, SOYBEAN: 5040, WHEAT: 2430, COTTON: 7410 } },
    MND_AKO: { id: "MND_AKO", name: "Akola APMC", district: "Akola", state: "Maharashtra", lat: 20.7002, lng: 77.0082, cess: 0.014, isNationalHub: false, tagline: "Vidarbha Cotton & Pulse Yard", prices: { ONION: 2410, TOMATO: 1780, POTATO: 1490, SOYBEAN: 5120, WHEAT: 2420, COTTON: 7680 } },

    // --- 13. MADHYA PRADESH ---
    MND_IND: { id: "MND_IND", name: "Indore APMC (Madhya Pradesh)", district: "Indore", state: "Madhya Pradesh", lat: 22.7196, lng: 75.8577, cess: 0.010, isNationalHub: true, tagline: "Malwa Plateau Soybean & Wheat Exchange", prices: { ONION: 2250, TOMATO: 1460, POTATO: 1080, SOYBEAN: 7280, WHEAT: 2790, COTTON: 8320 } },
    MND_NEE: { id: "MND_NEE", name: "Neemuch APMC (MP)", district: "Neemuch", state: "Madhya Pradesh", lat: 24.4727, lng: 74.8631, cess: 0.015, isNationalHub: true, tagline: "Asia's Largest Garlic & Medicinal Herbs Mandi", prices: { ONION: 2590, TOMATO: 1810, POTATO: 1500, SOYBEAN: 5220, WHEAT: 2530, COTTON: 7420 } },
    MND_BHO: { id: "MND_BHO", name: "Bhopal APMC (Karond)", district: "Bhopal", state: "Madhya Pradesh", lat: 23.2599, lng: 77.4126, cess: 0.015, isNationalHub: false, tagline: "Capital Region Agro Terminal", prices: { ONION: 2610, TOMATO: 1860, POTATO: 1530, SOYBEAN: 5180, WHEAT: 2540, COTTON: 7410 } },
    MND_UJJ: { id: "MND_UJJ", name: "Ujjain APMC (Chimanganj)", district: "Ujjain", state: "Madhya Pradesh", lat: 23.1765, lng: 75.7885, cess: 0.015, isNationalHub: false, tagline: "Major Soybean & Gram Terminal", prices: { ONION: 2560, TOMATO: 1820, POTATO: 1510, SOYBEAN: 5210, WHEAT: 2520, COTTON: 7430 } },
    MND_JAB: { id: "MND_JAB", name: "Jabalpur APMC", district: "Jabalpur", state: "Madhya Pradesh", lat: 23.1815, lng: 79.9864, cess: 0.015, isNationalHub: false, tagline: "Green Pea & Pulse Terminal", prices: { ONION: 2570, TOMATO: 1850, POTATO: 1540, SOYBEAN: 5150, WHEAT: 2530, COTTON: 7400 } },

    // --- 14. CHHATTISGARH ---
    MND_RAI: { id: "MND_RAI", name: "Raipur APMC (Dumartarai)", district: "Raipur", state: "Chhattisgarh", lat: 21.2514, lng: 81.6296, cess: 0.015, isNationalHub: true, tagline: "Rice Bowl of Central India Terminal", prices: { ONION: 2680, TOMATO: 1910, POTATO: 1590, SOYBEAN: 5040, WHEAT: 2480, COTTON: 7350 } },
    MND_BIL: { id: "MND_BIL", name: "Bilaspur APMC (Tifra)", district: "Bilaspur", state: "Chhattisgarh", lat: 22.0797, lng: 82.1391, cess: 0.014, isNationalHub: false, tagline: "North Chhattisgarh Paddy & Maize Mandi", prices: { ONION: 2710, TOMATO: 1930, POTATO: 1610, SOYBEAN: 5010, WHEAT: 2470, COTTON: 7300 } },

    // --- 15. BIHAR ---
    MND_PAT: { id: "MND_PAT", name: "Patna APMC (Bazar Samiti)", district: "Patna", state: "Bihar", lat: 25.6093, lng: 85.1711, cess: 0.010, isNationalHub: false, tagline: "Central Bihar Agricultural Terminal", prices: { ONION: 2710, TOMATO: 1980, POTATO: 1560, SOYBEAN: 5010, WHEAT: 2540, COTTON: 7380 } },
    MND_PUR: { id: "MND_PUR", name: "Purnia APMC (Gulabbagh)", district: "Purnia", state: "Bihar", lat: 25.7771, lng: 87.5020, cess: 0.012, isNationalHub: true, tagline: "Eastern India's Largest Maize & Jute Mandi", prices: { ONION: 2760, TOMATO: 1920, POTATO: 1520, SOYBEAN: 5050, WHEAT: 2510, COTTON: 7420 } },
    MND_MUZ: { id: "MND_MUZ", name: "Muzaffarpur APMC", district: "Muzaffarpur", state: "Bihar", lat: 26.1209, lng: 85.3647, cess: 0.010, isNationalHub: false, tagline: "Shahi Litchi & Maize Belt Market", prices: { ONION: 2730, TOMATO: 1960, POTATO: 1540, SOYBEAN: 4990, WHEAT: 2530, COTTON: 7360 } },
    MND_BHA: { id: "MND_BHA", name: "Bhagalpur APMC", district: "Bhagalpur", state: "Bihar", lat: 25.2425, lng: 86.9842, cess: 0.010, isNationalHub: false, tagline: "Anga Region Commercial Grain Yard", prices: { ONION: 2750, TOMATO: 1950, POTATO: 1550, SOYBEAN: 5020, WHEAT: 2520, COTTON: 7390 } },
    MND_GAY: { id: "MND_GAY", name: "Gaya APMC", district: "Gaya", state: "Bihar", lat: 24.7914, lng: 85.0002, cess: 0.010, isNationalHub: false, tagline: "Magadh Regional Agro Terminal", prices: { ONION: 2750, TOMATO: 2020, POTATO: 1610, SOYBEAN: 5010, WHEAT: 2510, COTTON: 7320 } },

    // --- 16. WEST BENGAL ---
    MND_KOLK: { id: "MND_KOLK", name: "Kolkata APMC (Koley Market)", district: "Kolkata", state: "West Bengal", lat: 22.5697, lng: 88.3697, cess: 0.012, isNationalHub: true, tagline: "Eastern India Mega Wholesale Distribution Terminal", prices: { ONION: 2890, TOMATO: 2180, POTATO: 1690, SOYBEAN: 5080, WHEAT: 2490, COTTON: 7300 } },
    MND_SIL: { id: "MND_SIL", name: "Siliguri APMC", district: "Darjeeling", state: "West Bengal", lat: 26.7271, lng: 88.4230, cess: 0.013, isNationalHub: false, tagline: "North Bengal & North-East Gateway", prices: { ONION: 2980, TOMATO: 2250, POTATO: 1740, SOYBEAN: 4950, WHEAT: 2460, COTTON: 7200 } },
    MND_BUR: { id: "MND_BUR", name: "Burdwan APMC", district: "Purba Bardhaman", state: "West Bengal", lat: 23.2324, lng: 87.8615, cess: 0.012, isNationalHub: false, tagline: "Rice Bowl of West Bengal Mandi", prices: { ONION: 2840, TOMATO: 2120, POTATO: 1630, SOYBEAN: 5030, WHEAT: 2480, COTTON: 7280 } },
    MND_MAL: { id: "MND_MAL", name: "Malda APMC", district: "Malda", state: "West Bengal", lat: 25.0108, lng: 88.1411, cess: 0.012, isNationalHub: false, tagline: "Fazli Mango, Jute & Silk Trade Center", prices: { ONION: 2870, TOMATO: 2150, POTATO: 1670, SOYBEAN: 4990, WHEAT: 2470, COTTON: 7260 } },

    // --- 17. JHARKHAND ---
    MND_RAN: { id: "MND_RAN", name: "Ranchi APMC (Pandra)", district: "Ranchi", state: "Jharkhand", lat: 23.3441, lng: 85.3096, cess: 0.015, isNationalHub: true, tagline: "Chota Nagpur Plateau Vegetable & Grain Hub", prices: { ONION: 2790, TOMATO: 2040, POTATO: 1640, SOYBEAN: 5050, WHEAT: 2510, COTTON: 7340 } },
    MND_JAM_JH: { id: "MND_JAM_JH", name: "Jamshedpur APMC (Parsudih)", district: "East Singhbhum", state: "Jharkhand", lat: 22.8046, lng: 86.2029, cess: 0.014, isNationalHub: false, tagline: "Industrial Belt Agricultural Market", prices: { ONION: 2820, TOMATO: 2080, POTATO: 1660, SOYBEAN: 5030, WHEAT: 2500, COTTON: 7320 } },

    // --- 18. ODISHA ---
    MND_CUT: { id: "MND_CUT", name: "Cuttack APMC (Chhatra Bazar)", district: "Cuttack", state: "Odisha", lat: 20.4625, lng: 85.8828, cess: 0.013, isNationalHub: false, tagline: "Historic Coastal Odisha Commercial Yard", prices: { ONION: 2740, TOMATO: 2020, POTATO: 1650, SOYBEAN: 5020, WHEAT: 2490, COTTON: 7410 } },
    MND_BBS: { id: "MND_BBS", name: "Bhubaneswar APMC (Aiginia)", district: "Khurda", state: "Odisha", lat: 20.2961, lng: 85.8245, cess: 0.013, isNationalHub: true, tagline: "Modern Capital Perishable & Grain Terminal", prices: { ONION: 2760, TOMATO: 2050, POTATO: 1670, SOYBEAN: 5040, WHEAT: 2500, COTTON: 7430 } },
    MND_SAM: { id: "MND_SAM", name: "Sambalpur APMC (Khetrajpur)", district: "Sambalpur", state: "Odisha", lat: 21.4669, lng: 83.9812, cess: 0.014, isNationalHub: false, tagline: "Western Odisha Paddy & Grain Terminal", prices: { ONION: 2710, TOMATO: 1980, POTATO: 1620, SOYBEAN: 5060, WHEAT: 2470, COTTON: 7460 } },

    // --- 19. ANDHRA PRADESH ---
    MND_GUN: { id: "MND_GUN", name: "Guntur APMC (Andhra Pradesh)", district: "Guntur", state: "Andhra Pradesh", lat: 16.3067, lng: 80.4365, cess: 0.013, isNationalHub: true, tagline: "Asia's Largest Red Chili & Commercial Yard", prices: { ONION: 2620, TOMATO: 1950, POTATO: 1680, SOYBEAN: 5000, WHEAT: 2470, COTTON: 7650 } },
    MND_VIJ: { id: "MND_VIJ", name: "Vijayawada APMC (Gollapudi)", district: "NTR Krishna", state: "Andhra Pradesh", lat: 16.5062, lng: 80.6480, cess: 0.013, isNationalHub: false, tagline: "Krishna Delta Major Commercial Yard", prices: { ONION: 2650, TOMATO: 1970, POTATO: 1690, SOYBEAN: 5020, WHEAT: 2480, COTTON: 7620 } },
    MND_KUR: { id: "MND_KUR", name: "Kurnool APMC", district: "Kurnool", state: "Andhra Pradesh", lat: 15.8281, lng: 78.0373, cess: 0.014, isNationalHub: false, tagline: "Rayalaseema Onion, Cotton & Groundnut Hub", prices: { ONION: 2580, TOMATO: 1920, POTATO: 1660, SOYBEAN: 5040, WHEAT: 2460, COTTON: 7720 } },
    MND_TIR: { id: "MND_TIR", name: "Tirupati APMC", district: "Tirupati", state: "Andhra Pradesh", lat: 13.6288, lng: 79.4192, cess: 0.013, isNationalHub: false, tagline: "Southern Andhra Agri Terminal", prices: { ONION: 2750, TOMATO: 2080, POTATO: 1720, SOYBEAN: 5010, WHEAT: 2510, COTTON: 7520 } },

    // --- 20. TELANGANA ---
    MND_HYD: { id: "MND_HYD", name: "Hyderabad APMC (Bowenpally)", district: "Hyderabad", state: "Telangana", lat: 17.4727, lng: 78.4867, cess: 0.014, isNationalHub: true, tagline: "Telangana Mega Perishable & Agro Terminal", prices: { ONION: 2680, TOMATO: 1980, POTATO: 1680, SOYBEAN: 5120, WHEAT: 2520, COTTON: 7620 } },
    MND_WAR: { id: "MND_WAR", name: "Warangal APMC (Enmamula)", district: "Warangal", state: "Telangana", lat: 17.9784, lng: 79.6245, cess: 0.014, isNationalHub: true, tagline: "Telangana Cotton, Chili & Grain Mega Market", prices: { ONION: 2590, TOMATO: 1890, POTATO: 1610, SOYBEAN: 5180, WHEAT: 2470, COTTON: 7780 } },
    MND_NIZ: { id: "MND_NIZ", name: "Nizamabad APMC", district: "Nizamabad", state: "Telangana", lat: 18.6725, lng: 78.0941, cess: 0.014, isNationalHub: true, tagline: "Premier Turmeric, Maize & Soya Yard", prices: { ONION: 2620, TOMATO: 1880, POTATO: 1620, SOYBEAN: 5240, WHEAT: 2490, COTTON: 7710 } },
    MND_KHM: { id: "MND_KHM", name: "Khammam APMC", district: "Khammam", state: "Telangana", lat: 17.2473, lng: 80.1514, cess: 0.014, isNationalHub: false, tagline: "Red Chili & Cotton Commercial Yard", prices: { ONION: 2610, TOMATO: 1910, POTATO: 1640, SOYBEAN: 5140, WHEAT: 2480, COTTON: 7750 } },

    // --- 21. KARNATAKA ---
    MND_BLR: { id: "MND_BLR", name: "Yeshwanthpur APMC (Bengaluru)", district: "Bengaluru", state: "Karnataka", lat: 13.0238, lng: 77.5529, cess: 0.015, isNationalHub: true, tagline: "Southern Mega Distribution APMC", prices: { ONION: 2780, TOMATO: 2100, POTATO: 1720, SOYBEAN: 5060, WHEAT: 2540, COTTON: 7350 } },
    MND_MYS: { id: "MND_MYS", name: "Mysuru APMC (Bandipalya)", district: "Mysuru", state: "Karnataka", lat: 12.2958, lng: 76.6394, cess: 0.015, isNationalHub: false, tagline: "Heritage Agro & Paddy Terminal", prices: { ONION: 2790, TOMATO: 2080, POTATO: 1710, SOYBEAN: 5040, WHEAT: 2530, COTTON: 7320 } },
    MND_HUB: { id: "MND_HUB", name: "Hubballi APMC (Amaragol)", district: "Dharwad", state: "Karnataka", lat: 15.3647, lng: 75.1240, cess: 0.015, isNationalHub: true, tagline: "North Karnataka Mega Commercial Terminal", prices: { ONION: 2540, TOMATO: 1860, POTATO: 1590, SOYBEAN: 5160, WHEAT: 2480, COTTON: 7640 } },
    MND_BEL: { id: "MND_BEL", name: "Belagavi APMC", district: "Belagavi", state: "Karnataka", lat: 15.8497, lng: 74.4977, cess: 0.015, isNationalHub: false, tagline: "Border Region Veg & Grain Terminal", prices: { ONION: 2510, TOMATO: 1850, POTATO: 1580, SOYBEAN: 5120, WHEAT: 2470, COTTON: 7580 } },
    MND_RAI_KA: { id: "MND_RAI_KA", name: "Raichur APMC", district: "Raichur", state: "Karnataka", lat: 16.2076, lng: 77.3463, cess: 0.015, isNationalHub: false, tagline: "Sona Masoori Rice & Cotton Hub", prices: { ONION: 2580, TOMATO: 1890, POTATO: 1630, SOYBEAN: 5110, WHEAT: 2480, COTTON: 7740 } },

    // --- 22. TAMIL NADU ---
    MND_CHE: { id: "MND_CHE", name: "Chennai APMC (Koyambedu)", district: "Chennai", state: "Tamil Nadu", lat: 13.0694, lng: 80.1948, cess: 0.015, isNationalHub: true, tagline: "Asia's Premier Perishable & Vegetable Complex", prices: { ONION: 2880, TOMATO: 2220, POTATO: 1780, SOYBEAN: 5040, WHEAT: 2510, COTTON: 7550 } },
    MND_MAD: { id: "MND_MAD", name: "Madurai APMC (Paravai)", district: "Madurai", state: "Tamil Nadu", lat: 9.9620, lng: 78.0770, cess: 0.014, isNationalHub: false, tagline: "Southern Tamil Nadu Agro-Commercial Center", prices: { ONION: 2810, TOMATO: 2140, POTATO: 1740, SOYBEAN: 4980, WHEAT: 2480, COTTON: 7620 } },
    MND_CBE: { id: "MND_CBE", name: "Coimbatore APMC (MGR Market)", district: "Coimbatore", state: "Tamil Nadu", lat: 11.0168, lng: 76.9558, cess: 0.014, isNationalHub: false, tagline: "Kongu Region Agricultural Terminal", prices: { ONION: 2830, TOMATO: 2160, POTATO: 1750, SOYBEAN: 5020, WHEAT: 2500, COTTON: 7640 } },
    MND_ERO: { id: "MND_ERO", name: "Erode APMC (Perundurai)", district: "Erode", state: "Tamil Nadu", lat: 11.3410, lng: 77.7172, cess: 0.014, isNationalHub: true, tagline: "Turmeric City of India & Commercial Terminal", prices: { ONION: 2790, TOMATO: 2110, POTATO: 1710, SOYBEAN: 5060, WHEAT: 2490, COTTON: 7690 } },
    MND_SLM: { id: "MND_SLM", name: "Salem APMC", district: "Salem", state: "Tamil Nadu", lat: 11.6643, lng: 78.1460, cess: 0.014, isNationalHub: false, tagline: "Malgoa Mango & Tapioca Hub", prices: { ONION: 2820, TOMATO: 2130, POTATO: 1730, SOYBEAN: 5010, WHEAT: 2500, COTTON: 7610 } },

    // --- 23. KERALA ---
    MND_KOC: { id: "MND_KOC", name: "Kochi APMC (Aluva Market)", district: "Ernakulam", state: "Kerala", lat: 10.1076, lng: 76.3516, cess: 0.012, isNationalHub: true, tagline: "Kerala Commercial Spice & Vegetable Terminal", prices: { ONION: 2990, TOMATO: 2290, POTATO: 1820, SOYBEAN: 4920, WHEAT: 2530, COTTON: 7280 } },
    MND_TVM: { id: "MND_TVM", name: "Thiruvananthapuram APMC", district: "Thiruvananthapuram", state: "Kerala", lat: 8.5241, lng: 76.9366, cess: 0.012, isNationalHub: false, tagline: "State Capital Wholesale Yard", prices: { ONION: 3010, TOMATO: 2320, POTATO: 1840, SOYBEAN: 4900, WHEAT: 2540, COTTON: 7250 } },
    MND_CCJ: { id: "MND_CCJ", name: "Kozhikode APMC (Palayam)", district: "Kozhikode", state: "Kerala", lat: 11.2588, lng: 75.7804, cess: 0.012, isNationalHub: false, tagline: "Malabar Coast Spice & Produce Market", prices: { ONION: 2980, TOMATO: 2270, POTATO: 1810, SOYBEAN: 4930, WHEAT: 2520, COTTON: 7260 } },

    // --- 24. ASSAM ---
    MND_GUW: { id: "MND_GUW", name: "Guwahati APMC (Pamohi)", district: "Kamrup Metropolitan", state: "Assam", lat: 26.1158, lng: 91.6844, cess: 0.012, isNationalHub: true, tagline: "North-Eastern Regional Agro Hub", prices: { ONION: 3050, TOMATO: 2340, POTATO: 1860, SOYBEAN: 4890, WHEAT: 2480, COTTON: 7190 } },
    MND_DIB: { id: "MND_DIB", name: "Dibrugarh APMC", district: "Dibrugarh", state: "Assam", lat: 27.4728, lng: 94.9120, cess: 0.012, isNationalHub: false, tagline: "Upper Assam Tea & Agro Terminal", prices: { ONION: 3120, TOMATO: 2390, POTATO: 1890, SOYBEAN: 4850, WHEAT: 2450, COTTON: 7120 } },
    MND_JOR: { id: "MND_JOR", name: "Jorhat APMC", district: "Jorhat", state: "Assam", lat: 26.7509, lng: 94.2037, cess: 0.012, isNationalHub: false, tagline: "Brahmaputra Valley Agriculture Hub", prices: { ONION: 3090, TOMATO: 2360, POTATO: 1870, SOYBEAN: 4870, WHEAT: 2460, COTTON: 7150 } },

    // --- 25. MEGHALAYA ---
    MND_SHL: { id: "MND_SHL", name: "Shillong APMC (Mawiong)", district: "East Khasi Hills", state: "Meghalaya", lat: 25.5788, lng: 91.8933, cess: 0.012, isNationalHub: true, tagline: "Lakadong Turmeric, Ginger & Hill Produce Market", prices: { ONION: 3100, TOMATO: 2370, POTATO: 1880, SOYBEAN: 4880, WHEAT: 2470, COTTON: 7160 } },

    // --- 26. TRIPURA ---
    MND_AGT: { id: "MND_AGT", name: "Agartala APMC (Battala)", district: "West Tripura", state: "Tripura", lat: 23.8315, lng: 91.2868, cess: 0.012, isNationalHub: false, tagline: "Queen Pineapple & Rubber State Terminal", prices: { ONION: 3140, TOMATO: 2410, POTATO: 1910, SOYBEAN: 4830, WHEAT: 2440, COTTON: 7110 } },

    // --- 27. NAGALAND ---
    MND_DIM: { id: "MND_DIM", name: "Dimapur APMC", district: "Dimapur", state: "Nagaland", lat: 25.9068, lng: 93.7274, cess: 0.012, isNationalHub: false, tagline: "Nagaland Commercial Gateway & King Chili Yard", prices: { ONION: 3180, TOMATO: 2440, POTATO: 1930, SOYBEAN: 4820, WHEAT: 2430, COTTON: 7080 } },

    // --- 28. MANIPUR ---
    MND_IMP: { id: "MND_IMP", name: "Imphal APMC (Khwairamband)", district: "Imphal West", state: "Manipur", lat: 24.8170, lng: 93.9368, cess: 0.012, isNationalHub: false, tagline: "Iconic Historic Market & Black Rice Exchange", prices: { ONION: 3190, TOMATO: 2450, POTATO: 1940, SOYBEAN: 4810, WHEAT: 2420, COTTON: 7060 } },

    // --- 29. MIZORAM ---
    MND_AIZ: { id: "MND_AIZ", name: "Aizawl APMC (Bara Bazar)", district: "Aizawl", state: "Mizoram", lat: 23.7271, lng: 92.7176, cess: 0.012, isNationalHub: false, tagline: "Mizoram Anthurium, Ginger & Hill Produce Terminal", prices: { ONION: 3200, TOMATO: 2460, POTATO: 1950, SOYBEAN: 4800, WHEAT: 2410, COTTON: 7050 } },

    // --- 30. ARUNACHAL PRADESH ---
    MND_ITA: { id: "MND_ITA", name: "Naharlagun APMC (Itanagar)", district: "Papum Pare", state: "Arunachal Pradesh", lat: 27.1044, lng: 93.6953, cess: 0.012, isNationalHub: false, tagline: "Eastern Himalayan Kiwi & Organic Market", prices: { ONION: 3220, TOMATO: 2480, POTATO: 1960, SOYBEAN: 4790, WHEAT: 2400, COTTON: 7030 } },

    // --- 31. SIKKIM ---
    MND_GAN: { id: "MND_GAN", name: "Gangtok APMC (Lall Market)", district: "East Sikkim", state: "Sikkim", lat: 27.3389, lng: 88.6065, cess: 0.012, isNationalHub: true, tagline: "India's First 100% Organic State Market", prices: { ONION: 3160, TOMATO: 2420, POTATO: 1910, SOYBEAN: 4860, WHEAT: 2450, COTTON: 7120 } }
};

const VILLAGES = [
    // Maharashtra Farming Villages
    { name: "Junnar", district: "Pune", state: "Maharashtra", lat: 19.2065, lng: 73.8767, specialty: "Kukadi Valley · High-yield Tomato, Onion & Perishable Vegetable Cluster" },
    { name: "Khed", district: "Pune", state: "Maharashtra", lat: 18.8547, lng: 73.9056, specialty: "Bhima Basin · Jyoti Potato & Rabi Onion Farming Belt" },
    { name: "Daund", district: "Pune", state: "Maharashtra", lat: 18.4650, lng: 74.5824, specialty: "Bhima River Plain · Sugarcane, Wheat & Perishables Cluster" },
    { name: "Shirur", district: "Pune", state: "Maharashtra", lat: 18.8277, lng: 74.3789, specialty: "Ghod Basin · Onion, Bajra & Soybean Agricultural Hub" },
    { name: "Baramati", district: "Pune", state: "Maharashtra", lat: 18.1517, lng: 74.5772, specialty: "Nira Canal Belt · Precision Agri Hub (Grapes, Sugarcane & Vegetables)" },
    { name: "Niphad", district: "Nashik", state: "Maharashtra", lat: 20.0765, lng: 74.1086, specialty: "Godavari Valley · Heart of Nashik Red Onion & Grape Belt" },
    { name: "Yeola", district: "Nashik", state: "Maharashtra", lat: 20.0422, lng: 74.4878, specialty: "North Maharashtra · Premier Red Onion & Coarse Grain Center" },
    { name: "Sinnar", district: "Nashik", state: "Maharashtra", lat: 19.8456, lng: 73.9986, specialty: "Darna Basin · Highland Tomato & Perishable Produce Zone" },
    { name: "Dindori", district: "Nashik", state: "Maharashtra", lat: 20.2014, lng: 73.8344, specialty: "Kadwa Basin · Renowned Table Grapes & Fresh Vegetables" },
    { name: "Rahata", district: "Ahmednagar", state: "Maharashtra", lat: 19.6894, lng: 74.4922, specialty: "Pravara Basin · High-yield Onion, Wheat & Dairy farming" },
    { name: "Sangamner", district: "Ahmednagar", state: "Maharashtra", lat: 19.5765, lng: 74.2123, specialty: "Pravara Valley · Perishable Vegetables & Pomegranate hub" },
    { name: "Karveer", district: "Kolhapur", state: "Maharashtra", lat: 16.6800, lng: 74.2000, specialty: "Panchganga Basin · Sugarcane, Soybean & Rice Granary" },
    { name: "Mohol", district: "Solapur", state: "Maharashtra", lat: 17.8188, lng: 75.6494, specialty: "Sina Basin · Jowar, Pulses & Dryland Soybean hub" },
    { name: "Pandharpur", district: "Solapur", state: "Maharashtra", lat: 17.6775, lng: 75.3267, specialty: "Bhima Basin · Pomegranate, Onion & Rabi Jowar belt" },
    { name: "Raver", district: "Jalgaon", state: "Maharashtra", lat: 21.2464, lng: 76.0336, specialty: "Tapi Valley · Grand Nain Banana & Pulse Capital of Maharashtra" },

    // Pan-India Agricultural Source Villages
    { name: "Karnal Rural", district: "Karnal", state: "Haryana", lat: 29.7400, lng: 76.9200, specialty: "Indo-Gangetic Plain · World-famous Basmati Rice & Wheat Granary" },
    { name: "Mathura Dehat", district: "Mathura", state: "Uttar Pradesh", lat: 27.4924, lng: 77.6737, specialty: "Yamuna Basin · Potato, Mustard & Wheat farming cluster" },
    { name: "Alwar Rural", district: "Alwar", state: "Rajasthan", lat: 27.5530, lng: 76.6346, specialty: "Mewat Agricultural Zone · Mustard, Red Onion & Bajra belt" },
    { name: "Kota Rural", district: "Kota", state: "Rajasthan", lat: 25.1200, lng: 75.9200, specialty: "Chambal Valley Irrigation Belt · Soybean & Wheat basket" },
    { name: "Ujjain Rural", district: "Ujjain", state: "Madhya Pradesh", lat: 23.1765, lng: 75.7885, specialty: "Malwa Plateau · Premium Sharbati Wheat & Soybean heartland" },
    { name: "Bardhaman Gramin", district: "Purba Bardhaman", state: "West Bengal", lat: 23.2324, lng: 87.8615, specialty: "Damodar Basin · Rice Bowl of Bengal & Potato cluster" },
    { name: "Muzaffarpur Dehat", district: "Muzaffarpur", state: "Bihar", lat: 26.1209, lng: 85.3647, specialty: "Burhi Gandak Plains · Shahi Litchi & Maize farm belt" },
    { name: "Samastipur Rural", district: "Samastipur", state: "Bihar", lat: 25.8622, lng: 85.7811, specialty: "Mithila Fertile Belt · Winter Maize, Tobacco & Vegetables" },
    { name: "Warangal Rural", district: "Warangal", state: "Telangana", lat: 17.9200, lng: 79.5500, specialty: "Kakatiya Agro Zone · High-grade Cotton, Chili & Paddy belt" },
    { name: "Thanjavur Delta", district: "Thanjavur", state: "Tamil Nadu", lat: 10.7870, lng: 79.1378, specialty: "Cauvery Delta · Historic Rice Bowl & Coconut plantations" },
    { name: "Dindigul Rural", district: "Dindigul", state: "Tamil Nadu", lat: 10.3673, lng: 77.9803, specialty: "Sirumalai Foothills · Vegetable, Small Onion & Banana belt" },
    { name: "Wayanad Agri Belt", district: "Wayanad", state: "Kerala", lat: 11.6854, lng: 76.1320, specialty: "Western Ghats Highland · Spices, Tea, Coffee & Plantain belt" },
    { name: "Cuttack Gramya", district: "Cuttack", state: "Odisha", lat: 20.4100, lng: 85.9200, specialty: "Mahanadi Delta · Paddy, Pulses & Riverbed vegetable farming" },
    { name: "Kamrup Gramin", district: "Kamrup", state: "Assam", lat: 26.2200, lng: 91.5600, specialty: "Brahmaputra Valley · Organic Ginger, Assam Tea & Rice belt" },
    { name: "Anand Agri Hub", district: "Anand", state: "Gujarat", lat: 22.5645, lng: 72.9289, specialty: "Charotar Region · Amul Dairy Heartland, Tobacco & Vegetables" }
];

// Real 2026 Indian Commercial Truck FTL Spot-Market Benchmarks (per vehicle trip, NOT per quintal)
const VEHICLES = {
    BOLERO:  { name: "Bolero Pik-Up (1.5T)",      capacity: 15,  ratePerKm: 34.0,  rateRange: "₹25–₹42/km",  fixedCost: 300,  tollPerKm: 1.20, fuelShare: 0.42 },
    TATA407: { name: "Tata 407 LCV 14ft (3.5T)",  capacity: 35,  ratePerKm: 45.0,  rateRange: "₹36–₹55/km",  fixedCost: 500,  tollPerKm: 1.80, fuelShare: 0.45 },
    TRACTOR: { name: "Tractor Trolley (4.5T)",    capacity: 45,  ratePerKm: 28.0,  rateRange: "₹800–₹1,500 base + diesel", fixedCost: 1150, tollPerKm: 0.00, fuelShare: 0.50 },
    EICHER:  { name: "6-Wheeler Truck (9T)",      capacity: 90,  ratePerKm: 67.0,  rateRange: "₹52–₹82/km",  fixedCost: 900,  tollPerKm: 2.60, fuelShare: 0.46 },
    HEAVY:   { name: "10-Wheeler Heavy (18T)",    capacity: 180, ratePerKm: 102.0, rateRange: "₹80–₹125/km", fixedCost: 1500, tollPerKm: 3.80, fuelShare: 0.48 }
};

function computeFreightAndFees(distanceKm, quantity, vehicle, crop, mandi, opts = {}) {
    const trips = Math.max(1, Math.ceil(quantity / vehicle.capacity));
    const dieselNow = Number.isFinite(LOGISTICS_CONFIG.dieselPricePerLitre) ? LOGISTICS_CONFIG.dieselPricePerLitre : BENCHMARK_META.dieselBaseline;
    const fuelDelta = (dieselNow - BENCHMARK_META.dieselBaseline) / BENCHMARK_META.dieselBaseline;
    const fuelMultiplier = Math.max(0.70, 1 + (fuelDelta * (vehicle.fuelShare ?? 0.45)));
    const baseRatePerKm = (LOGISTICS_CONFIG.customRatePerKm && LOGISTICS_CONFIG.customRatePerKm > 0)
        ? LOGISTICS_CONFIG.customRatePerKm
        : vehicle.ratePerKm * fuelMultiplier;

    const oneWayLinehaul = distanceKm * baseRatePerKm * trips;
    const backhaulMultiplier = LOGISTICS_CONFIG.includeBackhaul ? 1.25 : 1.0;
    const tollCost = (LOGISTICS_CONFIG.includeTolls && distanceKm > 50)
        ? Math.round(distanceKm * (vehicle.tollPerKm || 0) * trips)
        : 0;
    const fixedLoadCost = vehicle.fixedCost * trips;
    const transportCost = opts.proRateByWeight && opts.totalCapacity > 0
        ? Math.round(((oneWayLinehaul * backhaulMultiplier) + tollCost + fixedLoadCost) * (quantity / opts.totalCapacity))
        : Math.round((oneWayLinehaul * backhaulMultiplier) + tollCost + fixedLoadCost);

    const pricePerQtl = (mandi.prices && mandi.prices[crop.id]) ? mandi.prices[crop.id] : crop.basePrice;
    const grossRevenue = Math.round(pricePerQtl * quantity);

    const adatCost = LOGISTICS_CONFIG.includeAdatHandling ? Math.round(grossRevenue * (crop.adatPct || 0.03)) : 0;
    const labourCost = LOGISTICS_CONFIG.includeAdatHandling ? Math.round(((crop.hamaliPerQtl || 3.40) + (crop.tolaiPerQtl || 2.70)) * quantity) : 0;
    const buyerCess = Math.round(grossRevenue * (mandi.cess || 0.01));
    const cessAmount = adatCost + labourCost + (LOGISTICS_CONFIG.includeBuyerCess ? buyerCess : 0);

    let transitLoss = 0;
    let bagPackingCost = 0;
    if (crop.category === "PERISHABLE") {
        const transitHours = distanceKm / 40.0;
        const lossPct = Math.min(0.25, transitHours * crop.spoilageRatePerHour);
        transitLoss = Math.round(grossRevenue * lossPct);
    } else if (crop.category === "GRAIN" && crop.bagCost) {
        bagPackingCost = Math.round(crop.bagCost * quantity);
    }
    const handlingDeduction = transitLoss + bagPackingCost;
    const netProfit = grossRevenue - transportCost - cessAmount - handlingDeduction;

    return {
        trips,
        effectiveRatePerKm: baseRatePerKm * backhaulMultiplier,
        tollCost,
        transportCost,
        adatCost,
        labourCost,
        buyerCess,
        cessAmount,
        pricePerQtl,
        grossRevenue,
        transitLoss,
        bagPackingCost,
        handlingDeduction,
        netProfit
    };
}

function updateLogisticsSummaryChip() {
    const chip = document.getElementById('logisticsSummaryChip');
    if (!chip) return;
    const parts = [`Diesel ₹${Number(LOGISTICS_CONFIG.dieselPricePerLitre).toFixed(2)}/L`];
    if (LOGISTICS_CONFIG.customRatePerKm) parts.push(`Custom ₹${LOGISTICS_CONFIG.customRatePerKm}/km`);
    if (LOGISTICS_CONFIG.includeBackhaul) parts.push('Backhaul +25%');
    if (LOGISTICS_CONFIG.includeTolls) parts.push('Tolls');
    if (LOGISTICS_CONFIG.includeAdatHandling) parts.push('Adat + Hamali');
    if (LOGISTICS_CONFIG.includeBuyerCess) parts.push('Incl. 1% Cess');
    chip.textContent = parts.join(' • ');
}

function loadLogisticsPrefs() {
    try {
        const raw = localStorage.getItem(BENCHMARK_META.storageKeyLogistics);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (Number.isFinite(parsed.dieselPricePerLitre)) LOGISTICS_CONFIG.dieselPricePerLitre = parsed.dieselPricePerLitre;
            if (parsed.customRatePerKm > 0) LOGISTICS_CONFIG.customRatePerKm = parsed.customRatePerKm;
            if (typeof parsed.includeBackhaul === 'boolean') LOGISTICS_CONFIG.includeBackhaul = parsed.includeBackhaul;
            if (typeof parsed.includeTolls === 'boolean') LOGISTICS_CONFIG.includeTolls = parsed.includeTolls;
            if (typeof parsed.includeAdatHandling === 'boolean') LOGISTICS_CONFIG.includeAdatHandling = parsed.includeAdatHandling;
            if (typeof parsed.includeBuyerCess === 'boolean') LOGISTICS_CONFIG.includeBuyerCess = parsed.includeBuyerCess;
        }
    } catch (e) {}
    const dEl = document.getElementById('dieselPriceInput');
    const rEl = document.getElementById('customRateInput');
    const bEl = document.getElementById('chkBackhaul');
    const tEl = document.getElementById('chkTolls');
    const aEl = document.getElementById('chkAdatHandling');
    const cEl = document.getElementById('chkBuyerCess');
    if (dEl) dEl.value = LOGISTICS_CONFIG.dieselPricePerLitre.toFixed(2);
    if (rEl && LOGISTICS_CONFIG.customRatePerKm) rEl.value = String(LOGISTICS_CONFIG.customRatePerKm);
    if (bEl) bEl.checked = LOGISTICS_CONFIG.includeBackhaul;
    if (tEl) tEl.checked = LOGISTICS_CONFIG.includeTolls;
    if (aEl) aEl.checked = LOGISTICS_CONFIG.includeAdatHandling;
    if (cEl) cEl.checked = LOGISTICS_CONFIG.includeBuyerCess;
    updateLogisticsSummaryChip();
}

function saveLogisticsPrefs() {
    try {
        localStorage.setItem(BENCHMARK_META.storageKeyLogistics, JSON.stringify(LOGISTICS_CONFIG));
    } catch (e) {}
    updateLogisticsSummaryChip();
}

// ==========================================
// 1.3 PAN-INDIA USER LOCATION & GEOLOCATION CONTROLLER
// ==========================================

const MAJOR_INDIAN_JUNCTIONS = {
    "Narayangaon": { lat: 19.1230, lng: 73.9740, state: "Maharashtra" },
    "Alephata": { lat: 19.1827, lng: 74.1165, state: "Maharashtra" },
    "Satara": { lat: 17.6805, lng: 73.9997, state: "Maharashtra" },
    "Phaltan": { lat: 17.9867, lng: 74.4364, state: "Maharashtra" },
    "Kurduvadi": { lat: 18.0847, lng: 75.4356, state: "Maharashtra" },
    "Kopargaon": { lat: 19.8833, lng: 74.4833, state: "Maharashtra" },
    "Bhusawal": { lat: 21.0455, lng: 75.7885, state: "Maharashtra" },
    "Dhule": { lat: 20.9042, lng: 74.7749, state: "Maharashtra" },
    "Aurangabad": { lat: 19.8762, lng: 75.3433, state: "Maharashtra" },
    "Nanded": { lat: 19.1383, lng: 77.3210, state: "Maharashtra" },
    "Yavatmal": { lat: 20.3888, lng: 78.1204, state: "Maharashtra" },
    "Surat": { lat: 21.1702, lng: 72.8311, state: "Gujarat" },
    "Vadodara": { lat: 22.3072, lng: 73.1812, state: "Gujarat" },
    "Ahmedabad": { lat: 23.0225, lng: 72.5714, state: "Gujarat" },
    "Ajmer": { lat: 26.4499, lng: 74.6399, state: "Rajasthan" },
    "Udaipur": { lat: 24.5854, lng: 73.7125, state: "Rajasthan" },
    "Gwalior": { lat: 26.2183, lng: 78.1828, state: "Madhya Pradesh" },
    "Agra": { lat: 27.1767, lng: 78.0081, state: "Uttar Pradesh" },
    "Jhansi": { lat: 25.4484, lng: 78.5685, state: "Uttar Pradesh" },
    "Karnal": { lat: 29.6857, lng: 76.9905, state: "Haryana" },
    "Ambala": { lat: 30.3782, lng: 76.7767, state: "Haryana" },
    "Kharagpur": { lat: 22.3361, lng: 87.3237, state: "West Bengal" },
    "Visakhapatnam": { lat: 17.6868, lng: 83.2185, state: "Andhra Pradesh" },
    "Salem": { lat: 11.6643, lng: 78.1460, state: "Tamil Nadu" },
    "Dindigul": { lat: 10.3673, lng: 77.9803, state: "Tamil Nadu" },
    "Belagavi": { lat: 15.8497, lng: 74.4977, state: "Karnataka" },
    "Hubballi": { lat: 15.3647, lng: 75.1240, state: "Karnataka" },
    "Hyderabad": { lat: 17.3850, lng: 78.4867, state: "Telangana" },
    "Vijayawada": { lat: 16.5062, lng: 80.6480, state: "Andhra Pradesh" },
    "Haridwar": { lat: 29.9457, lng: 78.1642, state: "Uttarakhand" },
    "Silchar": { lat: 24.8333, lng: 92.7789, state: "Assam" },
    "Ratlam": { lat: 23.3315, lng: 75.0367, state: "Madhya Pradesh" }
};

function haversineDistanceKm(lat1, lon1, lat2, lon2) {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}

function findNearestRoadNodes(lat, lng, maxCount = 3) {
    const allKnown = [];
    for (const m of Object.values(MANDIS)) {
        allKnown.push({ name: m.name, district: m.district, state: m.state, lat: m.lat, lng: m.lng, type: 'mandi' });
    }
    for (const v of VILLAGES) {
        allKnown.push({ name: v.name, district: v.district, state: v.state, lat: v.lat, lng: v.lng, type: 'village' });
    }
    for (const [jName, jObj] of Object.entries(MAJOR_INDIAN_JUNCTIONS)) {
        allKnown.push({ name: jName, district: jName, state: jObj.state, lat: jObj.lat, lng: jObj.lng, type: 'junction' });
    }

    const calculated = allKnown.map(n => {
        const straightKm = haversineDistanceKm(lat, lng, n.lat, n.lng);
        const roadKm = Math.max(1.0, Math.round(straightKm * 1.15 * 10) / 10);
        return { ...n, straightKm, roadKm };
    });

    calculated.sort((a, b) => a.straightKm - b.straightKm);
    return calculated.slice(0, maxCount);
}

function normalizeLocationQuery(raw) {
    return String(raw || '')
        .replace(/^📍\s*/g, '')
        .replace(/^your location\s*\((.+)\)$/i, '$1')
        .replace(/\s+/g, ' ')
        .trim()
        .toLowerCase();
}

function searchPanIndiaLocations(query, limit = 8) {
    const q = normalizeLocationQuery(query);
    if (!q) return [];

    const parenMatch = q.match(/^(.+?)\s*\(([^)]+)\)\s*$/);
    const qBase = parenMatch ? parenMatch[1].trim() : q;
    const qHint = parenMatch ? parenMatch[2].trim() : '';

    const candidates = [];
    const seen = new Set();

    function addCandidate(name, district, state, lat, lng, type) {
        const key = `${name}_${state}`.toLowerCase();
        if (seen.has(key)) return;
        seen.add(key);

        const nLower = (name || '').toLowerCase();
        const dLower = (district || '').toLowerCase();
        const sLower = (state || '').toLowerCase();
        const fullStateLabel = `${nLower} (${sLower})`;
        const fullDistStateLabel = dLower ? `${nLower} (${dLower}, ${sLower})` : fullStateLabel;
        const hintMatches = !qHint || sLower.includes(qHint) || dLower.includes(qHint) || qHint.includes(sLower) || qHint.includes(dLower);

        let matchScore = 0;
        if (nLower === q || fullStateLabel === q || fullDistStateLabel === q) {
            matchScore += 12;
        } else if (qBase && nLower === qBase && hintMatches) {
            matchScore += 10;
        }
        if (nLower.startsWith(q) || (qBase.length >= 2 && nLower.startsWith(qBase) && hintMatches)) {
            matchScore += 4;
        }
        if (nLower.includes(q) || (qBase.length >= 2 && nLower.includes(qBase) && hintMatches)) {
            matchScore += 2;
        }
        if (dLower && (dLower.includes(q) || (qBase.length >= 2 && dLower.includes(qBase) && hintMatches))) {
            matchScore += 1;
        }
        if (sLower && (sLower.includes(q) || (qBase.length >= 2 && sLower.includes(qBase)))) {
            matchScore += 1;
        }

        if (matchScore > 0) {
            candidates.push({ name, district, state, lat, lng, type, matchScore });
        }
    }

    for (const v of VILLAGES) {
        addCandidate(v.name, v.district, v.state, v.lat, v.lng, 'village');
    }
    for (const m of Object.values(MANDIS)) {
        addCandidate(m.name, m.district, m.state, m.lat, m.lng, 'mandi');
    }
    for (const [jName, jObj] of Object.entries(MAJOR_INDIAN_JUNCTIONS)) {
        addCandidate(jName, jName, jObj.state, jObj.lat, jObj.lng, 'junction');
    }

    candidates.sort((a, b) => b.matchScore - a.matchScore);
    return candidates.slice(0, limit);
}

let currentUserLocation = {
    nodeName: "Junnar",
    displayName: "Junnar (Pune, Maharashtra)",
    lat: 19.2065,
    lng: 73.8767,
    source: "default"
};

let userLocationMarker = null;
let isMapPickingMode = false;

function formatOriginLabel(name, state) {
    const cleanName = String(name || '').trim();
    const cleanState = String(state || '').trim();
    if (!cleanState) return cleanName;
    if (cleanName.toLowerCase().includes(cleanState.toLowerCase())) {
        return cleanName;
    }
    return `${cleanName} (${cleanState})`;
}

function getOriginDisplayName(villageName) {
    if (currentUserLocation && (villageName === currentUserLocation.nodeName || villageName === "Your Farm Location")) {
        return currentUserLocation.displayName;
    }
    return villageName || (VILLAGES[0] ? VILLAGES[0].name : "Junnar");
}

function escapeHtml(str) {
    return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function showToast(message, type = 'info') {
    const container = document.getElementById('kisanToastContainer');
    if (!container) return;
    while (container.children.length >= 2) {
        container.firstElementChild.remove();
    }
    const rawMsg = String(message ?? '');
    const safeMsg = rawMsg.length > 140 ? rawMsg.slice(0, 137) + '...' : rawMsg;
    const toast = document.createElement('div');
    toast.className = `kisan-toast ${type}`;
    const icon = type === 'success' ? '✅' : type === 'warning' ? '⚠️' : '📍';
    toast.innerHTML = `<span>${icon}</span> <span dir="auto">${escapeHtml(safeMsg)}</span>`;
    container.appendChild(toast);
    setTimeout(() => {
        toast.classList.add('toast-fade-out');
        setTimeout(() => toast.remove(), 280);
    }, 3800);
}

function setUserLocation(lat, lng, displayName, source = 'manual', options = {}) {
    const silent = Boolean(options && options.silent);
    const exactNode = (options && options.exactNodeName && roadGraph && roadGraph.adjList && roadGraph.adjList.has(options.exactNodeName))
        ? options.exactNodeName
        : null;
    const nodeName = "Your Farm Location";

    // 1. Remove previous dynamic road connections for user farm if present
    if (roadGraph && roadGraph.adjList && roadGraph.adjList.has(nodeName)) {
        const neighbors = roadGraph.adjList.get(nodeName) || [];
        neighbors.forEach(edge => {
            const backList = roadGraph.adjList.get(edge.dest);
            if (backList) {
                roadGraph.adjList.set(edge.dest, backList.filter(e => e.dest !== nodeName));
            }
        });
        roadGraph.adjList.delete(nodeName);
    }
    if (typeof dijkstraCache !== 'undefined') {
        dijkstraCache.delete(nodeName);
    }

    currentUserLocation = {
        nodeName: nodeName,
        displayName: displayName || `Custom Farm (${lat.toFixed(2)}°, ${lng.toFixed(2)}°)`,
        lat: lat,
        lng: lng,
        source: source
    };

    // 2. Connect user location directly to exact graph node or closest 3 road network nodes
    if (roadGraph) {
        roadGraph.addNode(nodeName);
        if (exactNode) {
            roadGraph.addRoad(nodeName, exactNode, 0, "Selected Origin");
        } else {
            const nearest = findNearestRoadNodes(lat, lng, 3);
            nearest.forEach(nn => {
                roadGraph.addRoad(nodeName, nn.name, nn.roadKm, "Connecting Highway Link");
            });
        }
    }

    // 3. Update hidden villageSelect
    const villageSelect = document.getElementById('villageSelect');
    if (villageSelect) {
        let opt = villageSelect.querySelector(`option[value="${nodeName}"]`);
        if (!opt) {
            opt = document.createElement('option');
            opt.value = nodeName;
            villageSelect.prepend(opt);
        }
        opt.textContent = `📍 ${currentUserLocation.displayName}`;
        villageSelect.value = nodeName;
    }

    // 4. Update UI input, clear button, and badge
    const manualInput = document.getElementById('manualLocationInput');
    if (manualInput) {
        manualInput.value = currentUserLocation.displayName;
    }
    const clearBtn = document.getElementById('btnClearManualLoc');
    if (clearBtn) {
        clearBtn.classList.toggle('hidden', !currentUserLocation.displayName);
    }
    const badgeLabel = document.getElementById('activeLocLabel');
    if (badgeLabel) {
        badgeLabel.textContent = `📍 ${currentUserLocation.displayName}`;
    }
    const badge = document.getElementById('currentLocationStatusBadge');
    if (badge) {
        badge.classList.add('badge-highlight');
        setTimeout(() => badge.classList.remove('badge-highlight'), 500);
    }
    const originDisp = document.getElementById('mapOriginDisplay');
    if (originDisp) {
        originDisp.innerHTML = `Origin: <strong>${escapeHtml(currentUserLocation.displayName)}</strong>`;
    }

    // 5. Update Map Marker
    updateUserLocationMarkerOnMap(lat, lng, currentUserLocation.displayName);

    // 6. Recalculate Net Profits
    if (!silent && typeof calculateNetProfits === 'function') {
        calculateNetProfits({ isUserAction: true });
    }

    // 7. Save state to localStorage
    localStorage.setItem('kisan_user_location_set', 'true');
    localStorage.setItem('kisan_last_loc', JSON.stringify({
        lat, lng, displayName: currentUserLocation.displayName, source
    }));
}

function updateUserLocationMarkerOnMap(lat, lng, displayName) {
    if (!leafletMap) return;
    if (userLocationMarker) {
        userLocationMarker.setLatLng([lat, lng]);
    } else {
        const customIcon = L.divIcon({
            html: `
                <div class="kisan-user-location-marker" title="Your Farm Origin (Drag to move)">
                    <div class="user-pulse-ring"></div>
                    <div class="user-pin-icon">📍</div>
                </div>
            `,
            className: 'user-pin-wrapper',
            iconSize: [32, 32],
            iconAnchor: [16, 16],
            popupAnchor: [0, -18]
        });
        userLocationMarker = L.marker([lat, lng], {
            icon: customIcon,
            draggable: true,
            title: 'Your Farm Origin (Drag to move)',
            alt: 'Your Farm Origin (Drag to move)'
        }).addTo(leafletMap);
        const markerEl = userLocationMarker.getElement();
        if (markerEl) {
            markerEl.setAttribute('aria-label', 'Your Farm Origin (Drag to move)');
        }
        userLocationMarker.on('dragend', (e) => {
            const pos = e.target.getLatLng();
            const nearest = findNearestRoadNodes(pos.lat, pos.lng, 1)[0];
            const placeName = nearest ? `near ${nearest.name} (${nearest.state || ''})` : `Farm (${pos.lat.toFixed(2)}°, ${pos.lng.toFixed(2)}°)`;
            setUserLocation(pos.lat, pos.lng, `📍 Your Location (${placeName})`, 'drag');
            showToast(`Farm origin moved to ${placeName}. Route recalculated.`, 'success');
        });
    }
    userLocationMarker.bindTooltip(`📍 Your Location: <strong>${escapeHtml(displayName)}</strong><br><small style="opacity:0.85;">Drag anywhere to change origin</small>`, {
        direction: 'top',
        offset: [0, -12],
        className: 'minimal-map-tooltip'
    });
}

function requestUserGeolocation(isAutoPrompt = false) {
    if (!navigator.geolocation) {
        showToast("Geolocation is not supported by your browser.", "warning");
        return;
    }

    showToast("Requesting GPS location permission...", "info");

    navigator.geolocation.getCurrentPosition(
        async (position) => {
            const lat = position.coords.latitude;
            const lng = position.coords.longitude;
            const nearest = findNearestRoadNodes(lat, lng, 1)[0];
            let detectedName = nearest ? `near ${nearest.name} (${nearest.state || ''})` : `GPS (${lat.toFixed(2)}°, ${lng.toFixed(2)}°)`;

            try {
                const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=11`, {
                    headers: { 'Accept': 'application/json' }
                });
                if (res.ok) {
                    const data = await res.json();
                    if (data && data.address) {
                        const city = data.address.city || data.address.town || data.address.village || data.address.county || data.address.state_district;
                        const state = data.address.state || '';
                        if (city) {
                            detectedName = state ? `${city}, ${state}` : city;
                        }
                    }
                }
            } catch (e) {
                // Ignore geocoding failure, fallback to nearest road node
            }

            setUserLocation(lat, lng, `📍 Your Location (${detectedName})`, 'gps');
            closeLocationPromptModal();
            showToast(`GPS location detected: ${detectedName}. Mandi routes updated.`, 'success');

            if (leafletMap) {
                leafletMap.flyTo([lat, lng], 8, { duration: 1.2 });
            }
        },
        (err) => {
            console.warn("Geolocation access denied or failed:", err);
            let msg = "Location permission was denied. Enter location manually or select on the map.";
            if (err.code === err.TIMEOUT) msg = "Location request timed out. Please enter manually or select on map.";
            showToast(msg, "warning");

            const searchInput = document.getElementById('modalLocSearchInput') || document.getElementById('manualLocationInput');
            if (searchInput) searchInput.focus();
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
}

function startMapPickMode() {
    ensureMapInitialized();
    closeLocationPromptModal();
    isMapPickingMode = true;

    const mapSection = document.getElementById('graphVisualizerSection');
    if (mapSection) {
        mapSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    const banner = document.getElementById('mapPickingBanner');
    if (banner) banner.classList.remove('hidden');

    const mapEl = document.getElementById('indiaLeafletMap');
    if (mapEl) mapEl.classList.add('map-picking-active');

    const btn = document.getElementById('btnMapPickOrigin');
    if (btn) btn.classList.add('active');

    showToast("📍 Tap anywhere on the map to set your farm location", "info");
}

function endMapPickMode() {
    isMapPickingMode = false;
    const banner = document.getElementById('mapPickingBanner');
    if (banner) banner.classList.add('hidden');

    const mapEl = document.getElementById('indiaLeafletMap');
    if (mapEl) mapEl.classList.remove('map-picking-active');

    const btn = document.getElementById('btnMapPickOrigin');
    if (btn) btn.classList.remove('active');
}

let modalReturnFocusEl = null;

function setBackgroundPageInert(isInert) {
    if (!('inert' in HTMLElement.prototype)) return;
    document.querySelectorAll('body > header, body > section, body > main, body > footer, .live-ticker-bar').forEach(el => {
        el.inert = isInert;
    });
}

function getOpenAccessibleModal() {
    for (const id of ['infoLegalModal', 'locationPromptModal', 'languageModal']) {
        const el = document.getElementById(id);
        if (el && !el.classList.contains('hidden')) return el;
    }
    return null;
}

function activateAccessibleModal(modalEl, focusSelector) {
    if (!modalEl) return;
    if (!modalReturnFocusEl && document.activeElement && !modalEl.contains(document.activeElement)) {
        modalReturnFocusEl = document.activeElement;
    }
    modalEl.classList.remove('hidden');
    setBackgroundPageInert(true);
    const focusEl = (focusSelector && modalEl.querySelector(focusSelector))
        || modalEl.querySelector('button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])');
    if (focusEl && typeof focusEl.focus === 'function') {
        focusEl.focus();
    }
}

function deactivateAccessibleModal(modalEl) {
    if (modalEl) modalEl.classList.add('hidden');
    if (!getOpenAccessibleModal()) {
        setBackgroundPageInert(false);
        const returnEl = modalReturnFocusEl;
        modalReturnFocusEl = null;
        if (returnEl && document.contains(returnEl) && typeof returnEl.focus === 'function') {
            returnEl.focus();
        }
    }
}

function openLocationPromptModal() {
    const modal = document.getElementById('locationPromptModal');
    activateAccessibleModal(modal, '#closeLocModalXBtn, #modalLocSearchInput, button');
}

function closeLocationPromptModal() {
    const modal = document.getElementById('locationPromptModal');
    deactivateAccessibleModal(modal);
    localStorage.setItem('kisan_loc_modal_dismissed', 'true');
}

let resolveLocationSeq = 0;
let activeGeocodeController = null;

async function resolveLocationQuery(rawQuery, options = {}) {
    const query = (rawQuery || '').trim();
    if (!query) return { ok: false, reason: 'empty' };

    if (query.length < 2 || query.length > 100 || /[<>"';]/.test(query) || /^(https?:|javascript:)/i.test(query) || !/[\p{L}\p{N}]/u.test(query)) {
        return { ok: false, reason: 'invalid', query };
    }

    const mySeq = ++resolveLocationSeq;
    const { allowGeocode = true, flyMap = true, silentToast = false } = options;

    if (currentUserLocation && normalizeLocationQuery(query) === normalizeLocationQuery(currentUserLocation.displayName)) {
        return { ok: true, alreadySynced: true };
    }

    // 1. Direct or partial match in national agricultural dataset
    const localMatches = searchPanIndiaLocations(query, 8);
    if (localMatches.length > 0) {
        if (activeGeocodeController) {
            activeGeocodeController.abort();
            activeGeocodeController = null;
        }
        const best = localMatches[0];
        const disp = formatOriginLabel(best.name, best.state);
        setUserLocation(best.lat, best.lng, disp, 'manual', { silent: true, exactNodeName: best.name });
        if (flyMap && leafletMap) {
            leafletMap.flyTo([best.lat, best.lng], 8, { duration: 1.0 });
        }
        if (!silentToast) {
            showToast(`Origin set to ${best.name}. Mandi routes updated.`, 'success');
        }
        return { ok: true, location: best, displayName: disp };
    }

    // 2. Coordinate pair input (e.g., "19.21, 73.88")
    const coordMatch = query.match(/^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/);
    if (coordMatch) {
        const lat = parseFloat(coordMatch[1]);
        const lng = parseFloat(coordMatch[2]);
        if (lat >= 6 && lat <= 38 && lng >= 68 && lng <= 98) {
            if (activeGeocodeController) {
                activeGeocodeController.abort();
                activeGeocodeController = null;
            }
            const nearest = findNearestRoadNodes(lat, lng, 1)[0];
            const disp = nearest ? `Near ${nearest.name} (${nearest.state})` : `Coords (${lat.toFixed(2)}°, ${lng.toFixed(2)}°)`;
            setUserLocation(lat, lng, disp, 'manual', { silent: true });
            if (flyMap && leafletMap) leafletMap.flyTo([lat, lng], 8, { duration: 1.0 });
            if (!silentToast) showToast(`Origin mapped to nearest road node (${nearest ? nearest.name : disp}).`, 'success');
            return { ok: true, displayName: disp };
        }
    }

    // 3. Online forward geocoding fallback via OpenStreetMap Nominatim
    if (allowGeocode && typeof fetch === 'function') {
        if (activeGeocodeController) {
            activeGeocodeController.abort();
        }
        const ctrl = new AbortController();
        activeGeocodeController = ctrl;
        const timer = setTimeout(() => ctrl.abort(), 4500);
        try {
            const url = `https://nominatim.openstreetmap.org/search?format=json&countrycodes=in&limit=1&q=${encodeURIComponent(query)}`;
            const res = await fetch(url, { headers: { 'Accept': 'application/json' }, signal: ctrl.signal });
            clearTimeout(timer);
            if (mySeq !== resolveLocationSeq) {
                return { ok: true, superseded: true };
            }
            if (res.ok) {
                const items = await res.json();
                if (mySeq !== resolveLocationSeq) {
                    return { ok: true, superseded: true };
                }
                if (Array.isArray(items) && items.length > 0) {
                    const hit = items[0];
                    const lat = parseFloat(hit.lat);
                    const lng = parseFloat(hit.lon);
                    if (Number.isFinite(lat) && Number.isFinite(lng)) {
                        const nearest = findNearestRoadNodes(lat, lng, 1)[0];
                        const shortLabel = (hit.display_name || query).split(',').slice(0, 2).join(', ').trim();
                        const disp = nearest ? `${shortLabel} (via ${nearest.name})` : shortLabel;
                        setUserLocation(lat, lng, disp, 'geocode', { silent: true });
                        if (flyMap && leafletMap) leafletMap.flyTo([lat, lng], 8, { duration: 1.0 });
                        if (!silentToast) showToast(`Origin resolved to ${shortLabel}. Routes connected via ${nearest ? nearest.name : 'highway network'}.`, 'success');
                        return { ok: true, displayName: disp };
                    }
                }
            }
        } catch (e) {
            clearTimeout(timer);
            if (e && e.name === 'AbortError') {
                return mySeq !== resolveLocationSeq ? { ok: true, superseded: true } : { ok: false, reason: 'aborted' };
            }
            // Network/offline timeout falls through to validation notice
        } finally {
            if (activeGeocodeController === ctrl) {
                activeGeocodeController = null;
            }
        }
    }

    if (mySeq !== resolveLocationSeq) {
        return { ok: true, superseded: true };
    }
    return { ok: false, reason: 'not_found', query };
}

function initLocationAutocomplete() {
    const manualInput = document.getElementById('manualLocationInput');
    const manualDropdown = document.getElementById('locationSuggestionsDropdown');
    const clearBtn = document.getElementById('btnClearManualLoc');

    const modalInput = document.getElementById('modalLocSearchInput');
    const modalDropdown = document.getElementById('modalLocSuggestions');

    const popularHubs = [
        { name: "Junnar", district: "Pune", state: "Maharashtra", lat: 19.2065, lng: 73.8767, type: "village", desc: "Tomato & Onion Valley" },
        { name: "Lasalgaon", district: "Nashik", state: "Maharashtra", lat: 20.1472, lng: 74.2281, type: "mandi", desc: "Asia's Largest Onion APMC" },
        { name: "Azadpur", district: "North Delhi", state: "Delhi", lat: 28.7161, lng: 77.1706, type: "mandi", desc: "National Capital Mega APMC" },
        { name: "Vashi (APMC)", district: "Navi Mumbai", state: "Maharashtra", lat: 19.0760, lng: 72.9980, type: "mandi", desc: "Mumbai Metro Trading Hub" },
        { name: "Pimpalgaon Baswant", district: "Nashik", state: "Maharashtra", lat: 20.1714, lng: 73.9877, type: "mandi", desc: "Grapes & Tomato Hub" },
        { name: "Indore", district: "Indore", state: "Madhya Pradesh", lat: 22.7196, lng: 75.8577, type: "mandi", desc: "Central India Mandi Hub" }
    ];

    function attachSearch(inputEl, dropdownEl, onSelected) {
        if (!inputEl || !dropdownEl) return;

        function renderQuickMenu() {
            dropdownEl.innerHTML = `
                <div class="loc-dropdown-header">Quick Location Actions</div>
                <div class="loc-quick-item" id="quickGpsAction-${inputEl.id}">
                    <span class="loc-quick-icon">🎯</span>
                    <div class="loc-sugg-main">
                        <span class="loc-sugg-title">Use Current Location (GPS)</span>
                        <span class="loc-sugg-sub">Auto-detect device coordinates</span>
                    </div>
                </div>
                <div class="loc-quick-item" id="quickMapAction-${inputEl.id}">
                    <span class="loc-quick-icon">🗺️</span>
                    <div class="loc-sugg-main">
                        <span class="loc-sugg-title">Pick Location on GIS Map</span>
                        <span class="loc-sugg-sub">Tap any farm, road, or village on interactive map</span>
                    </div>
                </div>
                <div class="loc-dropdown-header">Popular Agricultural Hubs</div>
            `;

            popularHubs.forEach(hub => {
                const item = document.createElement('div');
                item.className = 'loc-suggestion-item';
                const typeIcon = hub.type === 'mandi' ? '🏛️' : '🏡';
                item.innerHTML = `
                    <div class="loc-sugg-main">
                        <span class="loc-sugg-title">${typeIcon} ${hub.name}</span>
                        <span class="loc-sugg-sub">${hub.district ? hub.district + ', ' : ''}${hub.state} • ${hub.desc}</span>
                    </div>
                    <span class="loc-sugg-badge">${hub.type === 'mandi' ? 'APMC Mandi' : 'Farm Belt'}</span>
                `;
                item.addEventListener('click', (e) => {
                    e.stopPropagation();
                    selectLocation(hub);
                });
                dropdownEl.appendChild(item);
            });

            const gpsAction = dropdownEl.querySelector(`#quickGpsAction-${inputEl.id}`);
            if (gpsAction) {
                gpsAction.addEventListener('click', (e) => {
                    e.stopPropagation();
                    dropdownEl.classList.add('hidden');
                    requestUserGeolocation(false);
                });
            }

            const mapAction = dropdownEl.querySelector(`#quickMapAction-${inputEl.id}`);
            if (mapAction) {
                mapAction.addEventListener('click', (e) => {
                    e.stopPropagation();
                    dropdownEl.classList.add('hidden');
                    startMapPickMode();
                });
            }

            dropdownEl.classList.remove('hidden');
        }

        function selectLocation(loc) {
            const disp = formatOriginLabel(loc.name, loc.state);
            inputEl.value = disp;
            dropdownEl.classList.add('hidden');
            setUserLocation(loc.lat, loc.lng, disp, 'manual', { exactNodeName: loc.name });
            showToast(`Origin set to ${loc.name}. Mandi routes updated.`, 'success');
            if (leafletMap) {
                leafletMap.flyTo([loc.lat, loc.lng], 8, { duration: 1.0 });
            }
            if (onSelected) onSelected(loc);
        }

        function maybeOpenQuickMenu() {
            const query = inputEl.value.trim().toLowerCase();
            const matchesCurrentDefault = currentUserLocation &&
                normalizeLocationQuery(query) === normalizeLocationQuery(currentUserLocation.displayName);
            if (!query || query.length < 2 || matchesCurrentDefault) {
                renderQuickMenu();
            }
        }

        inputEl.addEventListener('focus', maybeOpenQuickMenu);

        inputEl.addEventListener('click', () => {
            if (dropdownEl.classList.contains('hidden')) {
                maybeOpenQuickMenu();
            }
        });

        inputEl.addEventListener('input', () => {
            const query = inputEl.value.trim().toLowerCase();
            if (clearBtn && inputEl === manualInput) {
                clearBtn.classList.toggle('hidden', !query);
            }
            if (!query) {
                renderQuickMenu();
                return;
            }

            const results = searchPanIndiaLocations(query, 8);
            if (results.length === 0) {
                dropdownEl.innerHTML = `
                    <div class="loc-suggestion-item" style="cursor:default;opacity:0.75;">
                        <span class="text-xs">No direct matches. Press Enter to search nearest road node.</span>
                    </div>
                `;
                dropdownEl.classList.remove('hidden');
                return;
            }

            const frag = document.createDocumentFragment();
            results.forEach(loc => {
                const item = document.createElement('div');
                item.className = 'loc-suggestion-item';
                const typeIcon = loc.type === 'mandi' ? '🏛️' : loc.type === 'village' ? '🏡' : '🛣️';
                const typeBadge = loc.type === 'mandi' ? 'APMC Mandi' : loc.type === 'village' ? 'Farm Belt' : 'Highway Hub';

                item.innerHTML = `
                    <div class="loc-sugg-main">
                        <span class="loc-sugg-title">${typeIcon} ${escapeHtml(loc.name)}</span>
                        <span class="loc-sugg-sub">${loc.district ? escapeHtml(loc.district) + ' District, ' : ''}${escapeHtml(loc.state)}</span>
                    </div>
                    <span class="loc-sugg-badge">${typeBadge}</span>
                `;
                item.addEventListener('click', (e) => {
                    e.stopPropagation();
                    selectLocation(loc);
                });
                frag.appendChild(item);
            });

            dropdownEl.innerHTML = '';
            dropdownEl.appendChild(frag);
            dropdownEl.classList.remove('hidden');
        });

        inputEl.addEventListener('keydown', async (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                dropdownEl.classList.add('hidden');
                const res = await resolveLocationQuery(inputEl.value, { allowGeocode: true, flyMap: true });
                if (res.superseded || res.reason === 'aborted') return;
                if (res.ok) {
                    if (typeof calculateNetProfits === 'function') {
                        calculateNetProfits({ isUserAction: true });
                    }
                    if (onSelected && res.location) onSelected(res.location);
                } else if (res.reason === 'empty') {
                    showToast('Please enter a village, city, or district name.', 'warning');
                } else {
                    const qRaw = inputEl.value.trim();
                    const qPreview = qRaw.length > 36 ? qRaw.slice(0, 33) + '...' : qRaw;
                    showToast(`No matching road node found for "${qPreview}". Select a suggestion, use GPS, or pick on the map.`, 'warning');
                }
            } else if (e.key === 'Escape') {
                dropdownEl.classList.add('hidden');
            }
        });

        document.addEventListener('click', (e) => {
            if (!inputEl.contains(e.target) && !dropdownEl.contains(e.target)) {
                dropdownEl.classList.add('hidden');
            }
        });
    }

    attachSearch(manualInput, manualDropdown);
    attachSearch(modalInput, modalDropdown, () => {
        closeLocationPromptModal();
    });

    if (clearBtn && manualInput) {
        clearBtn.classList.toggle('hidden', !manualInput.value.trim());
        clearBtn.addEventListener('click', () => {
            manualInput.value = '';
            clearBtn.classList.add('hidden');
            manualInput.focus();
        });
    }
}

// ==========================================
// 2. GRAPH & HANDCRAFTED DIJKSTRA ALGORITHM
// ==========================================

class RoadNetworkGraph {
    constructor() {
        this.adjList = new Map();
    }

    addNode(node) {
        if (!this.adjList.has(node)) {
            this.adjList.set(node, []);
        }
    }

    addRoad(u, v, distKm, roadType) {
        this.addNode(u);
        this.addNode(v);
        this.adjList.get(u).push({ dest: v, dist: distKm, roadType });
        this.adjList.get(v).push({ dest: u, dist: distKm, roadType });
    }

    /**
     * Handcrafted Dijkstra's Algorithm
     * Computes shortest distance and predecessor path from source node to all reachable nodes.
     */
    computeShortestPaths(source) {
        if (!this.adjList.has(source)) return {};

        const distances = {};
        const predecessors = {};
        const visited = new Set();

        for (const node of this.adjList.keys()) {
            distances[node] = Infinity;
        }
        distances[source] = 0;

        // Min-Priority Queue implementation using simple array
        const pq = [{ node: source, dist: 0 }];

        while (pq.length > 0) {
            // Extract minimum distance node
            pq.sort((a, b) => a.dist - b.dist);
            const { node: u } = pq.shift();

            if (visited.has(u)) continue;
            visited.add(u);

            const neighbors = this.adjList.get(u) || [];
            for (const edge of neighbors) {
                const v = edge.dest;
                if (visited.has(v)) continue;

                const alt = distances[u] + edge.dist;
                if (alt < distances[v]) {
                    distances[v] = alt;
                    predecessors[v] = u;
                    pq.push({ node: v, dist: alt });
                }
            }
        }

        // Reconstruct paths
        const results = {};
        for (const target of this.adjList.keys()) {
            if (distances[target] !== Infinity) {
                const path = [];
                let curr = target;
                while (curr) {
                    path.unshift(curr);
                    if (curr === source) break;
                    curr = predecessors[curr];
                }
                if (path[0] === source) {
                    results[target] = {
                        distance: distances[target],
                        path: path
                    };
                }
            }
        }
        return results;
    }
}

// Build Maharashtra APMC Road Graph
const roadGraph = new RoadNetworkGraph();

function initRoadGraph() {
    // 1. Pune & Maharashtra local clusters
    const P = "Pune APMC (Gultekdi)";
    const LAS = "Lasalgaon APMC";
    const NSK = "Nashik APMC";
    const AHM = "Ahmednagar APMC";
    const KOL = "Kolhapur APMC";
    const SOL = "Solapur APMC";
    const JAL = "Jalgaon APMC";
    const LAT = "Latur APMC";
    const VAS = "Vashi APMC (Navi Mumbai)";
    const NAG = "Nagpur APMC (Kalamna)";
    const AUR = "Chhatrapati Sambhajinagar APMC";
    const AKO = "Akola APMC";

    // Pune cluster
    roadGraph.addRoad("Junnar", "Narayangaon", 16.0, "SH");
    roadGraph.addRoad("Narayangaon", "Khed", 38.0, "NH60");
    roadGraph.addRoad("Khed", P, 42.0, "NH60");
    roadGraph.addRoad("Narayangaon", "Alephata", 18.0, "NH60");
    roadGraph.addRoad("Alephata", AHM, 72.0, "SH50");
    roadGraph.addRoad("Alephata", "Sangamner", 48.0, "NH60");
    roadGraph.addRoad("Shirur", P, 64.0, "Nagar-Pune SH");
    roadGraph.addRoad("Shirur", AHM, 56.0, "Nagar-Pune SH");
    roadGraph.addRoad("Daund", P, 82.0, "SH");
    roadGraph.addRoad("Daund", "Shirur", 44.0, "MDR");
    roadGraph.addRoad("Daund", AHM, 74.0, "SH");
    roadGraph.addRoad("Baramati", P, 102.0, "SH61");
    roadGraph.addRoad("Baramati", "Daund", 46.0, "MDR");
    roadGraph.addRoad("Baramati", "Phaltan", 38.0, "SH");
    roadGraph.addRoad("Phaltan", "Pandharpur", 85.0, "SH71");

    // Nashik cluster
    roadGraph.addRoad("Niphad", LAS, 16.0, "MDR");
    roadGraph.addRoad("Niphad", NSK, 38.0, "SH");
    roadGraph.addRoad("Yeola", LAS, 24.0, "SH30");
    roadGraph.addRoad("Yeola", "Kopargaon", 28.0, "SH30");
    roadGraph.addRoad("Kopargaon", "Rahata", 16.0, "SH10");
    roadGraph.addRoad("Rahata", AHM, 76.0, "SH");
    roadGraph.addRoad("Rahata", "Sangamner", 42.0, "SH24");
    roadGraph.addRoad("Sangamner", "Sinnar", 48.0, "NH60");
    roadGraph.addRoad("Sinnar", NSK, 28.0, "NH60");
    roadGraph.addRoad("Dindori", NSK, 24.0, "MDR");
    roadGraph.addRoad("Dindori", "Niphad", 34.0, "Rural");

    // Southern Maharashtra cluster
    roadGraph.addRoad("Karveer", KOL, 14.0, "City Road");
    roadGraph.addRoad(KOL, "Satara", 120.0, "NH48");
    roadGraph.addRoad("Satara", P, 112.0, "NH48");
    roadGraph.addRoad("Mohol", SOL, 34.0, "NH65");
    roadGraph.addRoad("Pandharpur", "Mohol", 42.0, "SH161");
    roadGraph.addRoad("Pandharpur", SOL, 72.0, "NH561");
    roadGraph.addRoad(SOL, LAT, 124.0, "NH361");
    roadGraph.addRoad("Mohol", "Kurduvadi", 36.0, "SH141");
    roadGraph.addRoad("Kurduvadi", "Daund", 95.0, "SH68");

    // Northern Maharashtra cluster
    roadGraph.addRoad("Raver", "Bhusawal", 32.0, "SH4");
    roadGraph.addRoad("Bhusawal", JAL, 26.0, "NH53");
    roadGraph.addRoad(JAL, "Dhule", 88.0, "NH53");
    roadGraph.addRoad("Dhule", NSK, 155.0, "NH52");

    // Maharashtra Inter-Mandi arteries
    roadGraph.addRoad(P, VAS, 148.0, "Mumbai-Pune Expressway");
    roadGraph.addRoad(NSK, VAS, 162.0, "NH160");
    roadGraph.addRoad(P, AHM, 122.0, "SH27");
    roadGraph.addRoad(AHM, AUR, 114.0, "SH");
    roadGraph.addRoad(AUR, JAL, 158.0, "NH52");
    roadGraph.addRoad(AUR, LAT, 220.0, "NH52");
    roadGraph.addRoad(AUR, AKO, 230.0, "Samruddhi Mahamarg");
    roadGraph.addRoad(AKO, NAG, 250.0, "NH53");
    roadGraph.addRoad(LAT, "Nanded", 130.0, "NH361");
    roadGraph.addRoad("Nanded", AKO, 190.0, "NH161");
    roadGraph.addRoad("Nanded", "Yavatmal", 185.0, "NH361");
    roadGraph.addRoad("Yavatmal", NAG, 152.0, "NH361");

    // 2. DELHI & NCR Corridors
    const DEL = "Azadpur APMC (Delhi)";
    const GHA = "Ghazipur APMC (Delhi)";
    const OBL = "Okhla APMC (Delhi)";
    roadGraph.addRoad(DEL, GHA, 18.0, "Delhi Inner Ring");
    roadGraph.addRoad(DEL, OBL, 22.0, "Delhi Outer Ring");
    roadGraph.addRoad(DEL, "Meerut APMC", 75.0, "Delhi-Meerut Expy");
    roadGraph.addRoad("Meerut APMC", "Aligarh APMC", 135.0, "NH334");
    roadGraph.addRoad("Aligarh APMC", "Agra APMC", 85.0, "NH509");

    // 3. PUNJAB & HARYANA & CHANDIGARH (NH44 / NH7 / NH9 / NH54)
    const KHA = "Khanna APMC (Punjab)";
    const LUD = "Ludhiana APMC";
    const ASR = "Amritsar APMC (Bhagtanwala)";
    const JAL_PB = "Jalandhar APMC (Maksudan)";
    const BTI = "Bathinda APMC";
    const KARN = "Karnal APMC";
    const AMB = "Ambala APMC";
    const CHD = "Chandigarh APMC (Sector 26)";
    const SIR = "Sirsa APMC";
    const HIS = "Hisar APMC";
    const ROH = "Rohtak APMC";

    roadGraph.addRoad(DEL, ROH, 72.0, "NH9");
    roadGraph.addRoad(ROH, HIS, 98.0, "NH9");
    roadGraph.addRoad(HIS, SIR, 82.0, "NH9");
    roadGraph.addRoad(SIR, BTI, 78.0, "NH54");
    roadGraph.addRoad(BTI, LUD, 140.0, "NH7");
    roadGraph.addRoad(BTI, "Sri Ganganagar APMC", 125.0, "NH62");

    roadGraph.addRoad(DEL, KARN, 125.0, "NH44");
    roadGraph.addRoad("Karnal Rural", KARN, 14.0, "Rural Link");
    roadGraph.addRoad(KARN, AMB, 85.0, "NH44");
    roadGraph.addRoad(AMB, KHA, 82.0, "NH44");
    roadGraph.addRoad(KHA, LUD, 42.0, "NH44");
    roadGraph.addRoad(LUD, JAL_PB, 60.0, "NH44");
    roadGraph.addRoad(JAL_PB, ASR, 80.0, "NH44");

    roadGraph.addRoad(AMB, CHD, 45.0, "NH152");

    // 4. HIMACHAL PRADESH & JAMMU-KASHMIR (NH44 / NH5 / NH1)
    const SHI = "Shimla APMC (Dhalli)";
    const SOL_HP = "Solan APMC";
    const KUL = "Kullu APMC (Bajaura)";
    const SOP = "Sopore Fruit Mandi (J&K)";
    const SRI = "Srinagar APMC (Parimpora)";
    const JAM = "Jammu APMC (Narwal Mandi)";

    roadGraph.addRoad(CHD, SOL_HP, 68.0, "NH5");
    roadGraph.addRoad(SOL_HP, SHI, 46.0, "NH5");
    roadGraph.addRoad(SHI, KUL, 205.0, "NH305");
    roadGraph.addRoad(ASR, JAM, 215.0, "NH44");
    roadGraph.addRoad(JAL_PB, JAM, 215.0, "NH44");
    roadGraph.addRoad(JAM, SRI, 260.0, "NH44");
    roadGraph.addRoad(SRI, SOP, 50.0, "NH1");

    // 5. UTTARAKHAND (NH7 / NH34 / NH530)
    const DDN = "Dehradun APMC (Niranjanpur)";
    const HAL = "Haldwani APMC (Uttarakhand)";
    roadGraph.addRoad(CHD, DDN, 165.0, "NH7");
    roadGraph.addRoad(DDN, "Haridwar", 52.0, "NH34");
    roadGraph.addRoad("Haridwar", HAL, 175.0, "NH734");
    roadGraph.addRoad(HAL, "Bareilly APMC", 105.0, "NH530");

    // 6. UTTAR PRADESH CORRIDORS (NH19 / NH27 / NH30)
    const AGR = "Agra APMC";
    const KAN = "Kanpur APMC (Kalyanpur)";
    const LKO = "Lucknow APMC (Dubagga)";
    const BAR = "Bareilly APMC";
    const GOR = "Gorakhpur APMC";
    const PRY = "Prayagraj APMC (Mundera)";
    const VAR = "Varanasi APMC (Chandpur)";

    roadGraph.addRoad(DEL, "Mathura Dehat", 140.0, "Yamuna Expressway");
    roadGraph.addRoad("Mathura Dehat", AGR, 45.0, "NH19");
    roadGraph.addRoad(AGR, KAN, 275.0, "NH19");
    roadGraph.addRoad(KAN, LKO, 85.0, "NH27");
    roadGraph.addRoad(LKO, BAR, 245.0, "NH30");
    roadGraph.addRoad(LKO, GOR, 270.0, "NH27");
    roadGraph.addRoad(KAN, PRY, 200.0, "NH19");
    roadGraph.addRoad(PRY, VAR, 120.0, "NH19");
    roadGraph.addRoad(GOR, VAR, 195.0, "NH28");

    // 7. BIHAR & JHARKHAND & BENGAL (NH19 / NH22 / NH33 / NH27)
    const PAT = "Patna APMC (Bazar Samiti)";
    const PUR = "Purnia APMC (Gulabbagh)";
    const MUZ = "Muzaffarpur APMC";
    const BHA = "Bhagalpur APMC";
    const GAY = "Gaya APMC";
    const RAN = "Ranchi APMC (Pandra)";
    const JAM_JH = "Jamshedpur APMC (Parsudih)";
    const KOLK = "Kolkata APMC (Koley Market)";
    const BUR = "Burdwan APMC";
    const MAL = "Malda APMC";
    const SIL = "Siliguri APMC";
    const GAN = "Gangtok APMC (Lall Market)";

    roadGraph.addRoad(VAR, PAT, 245.0, "NH19");
    roadGraph.addRoad(PAT, MUZ, 70.0, "NH22");
    roadGraph.addRoad("Muzaffarpur Dehat", MUZ, 12.0, "Rural Road");
    roadGraph.addRoad(MUZ, GOR, 230.0, "NH27");
    roadGraph.addRoad(PAT, GAY, 105.0, "NH22");
    roadGraph.addRoad(GAY, RAN, 180.0, "NH33");
    roadGraph.addRoad(RAN, JAM_JH, 130.0, "NH43");
    roadGraph.addRoad(JAM_JH, "Bardhaman Gramin", 160.0, "NH18");
    roadGraph.addRoad("Bardhaman Gramin", BUR, 14.0, "State Highway");
    roadGraph.addRoad(BUR, KOLK, 105.0, "NH19");
    roadGraph.addRoad(PAT, BHA, 225.0, "NH33");
    roadGraph.addRoad(BHA, PUR, 85.0, "NH31");
    roadGraph.addRoad("Samastipur Rural", PUR, 210.0, "NH27");
    roadGraph.addRoad(BHA, MAL, 135.0, "NH80");
    roadGraph.addRoad(MAL, SIL, 235.0, "NH12");
    roadGraph.addRoad(PUR, SIL, 165.0, "NH27");
    roadGraph.addRoad(SIL, GAN, 115.0, "NH10");

    // 8. NORTH-EAST CORRIDORS (NH27 / NH6 / NH8 / NH2 / NH15 / NH29 / NH306)
    const GUW = "Guwahati APMC (Pamohi)";
    const DIB = "Dibrugarh APMC";
    const JOR = "Jorhat APMC";
    const SHL = "Shillong APMC (Mawiong)";
    const AGT = "Agartala APMC (Battala)";
    const DIM = "Dimapur APMC";
    const IMP = "Imphal APMC (Khwairamband)";
    const AIZ = "Aizawl APMC (Bara Bazar)";
    const ITA = "Naharlagun APMC (Itanagar)";

    roadGraph.addRoad(SIL, "Kamrup Gramin", 430.0, "NH27");
    roadGraph.addRoad("Kamrup Gramin", GUW, 25.0, "NH27");
    roadGraph.addRoad(GUW, SHL, 95.0, "NH6");
    roadGraph.addRoad(SHL, "Silchar", 215.0, "NH6");
    roadGraph.addRoad("Silchar", AGT, 290.0, "NH8");
    roadGraph.addRoad("Silchar", AIZ, 180.0, "NH306");
    roadGraph.addRoad(GUW, JOR, 305.0, "NH715");
    roadGraph.addRoad(JOR, DIB, 135.0, "NH2");
    roadGraph.addRoad(JOR, DIM, 130.0, "NH29");
    roadGraph.addRoad(DIM, IMP, 205.0, "NH2");
    roadGraph.addRoad(GUW, ITA, 320.0, "NH15");

    // 9. RAJASTHAN CORRIDORS (NH48 / NH52 / NH62 / NH25 / NH21)
    const JAI = "Jaipur APMC (Muhana Mandi)";
    const KOT = "Kota APMC (Bhamashah)";
    const JOD = "Jodhpur APMC (Bhagat Ki Kothi)";
    const BIK = "Bikaner APMC (Karni Nagar)";
    const SGN = "Sri Ganganagar APMC";
    const ALW = "Alwar APMC";

    roadGraph.addRoad(DEL, "Alwar Rural", 140.0, "Delhi-Mumbai Expy");
    roadGraph.addRoad("Alwar Rural", ALW, 12.0, "MDR");
    roadGraph.addRoad(ALW, JAI, 145.0, "NH21");
    roadGraph.addRoad(ALW, AGR, 160.0, "NH21");
    roadGraph.addRoad(JAI, "Ajmer", 135.0, "NH48");
    roadGraph.addRoad("Ajmer", JOD, 205.0, "NH25");
    roadGraph.addRoad(JOD, BIK, 250.0, "NH62");
    roadGraph.addRoad(BIK, SGN, 245.0, "NH62");
    roadGraph.addRoad(JAI, KOT, 240.0, "NH52");
    roadGraph.addRoad("Kota Rural", KOT, 18.0, "SH33");
    roadGraph.addRoad("Ajmer", "Udaipur", 265.0, "NH48");
    roadGraph.addRoad("Udaipur", KOT, 270.0, "NH27");

    // 10. MADHYA PRADESH & CHHATTISGARH (NH52 / NH46 / NH44 / NH47 / NH53 / NH56)
    const IND = "Indore APMC (Madhya Pradesh)";
    const NEE = "Neemuch APMC (MP)";
    const BHO = "Bhopal APMC (Karond)";
    const UJJ = "Ujjain APMC (Chimanganj)";
    const JAB = "Jabalpur APMC";
    const RAI = "Raipur APMC (Dumartarai)";
    const BIL = "Bilaspur APMC (Tifra)";

    roadGraph.addRoad("Udaipur", NEE, 135.0, "NH56");
    roadGraph.addRoad(NEE, "Ratlam", 140.0, "NH56");
    roadGraph.addRoad("Ratlam", UJJ, 100.0, "SH17");
    roadGraph.addRoad("Ujjain Rural", UJJ, 12.0, "Rural Road");
    roadGraph.addRoad(UJJ, IND, 55.0, "SH27");
    roadGraph.addRoad(KOT, IND, 240.0, "NH52");
    roadGraph.addRoad("Dhule", IND, 258.0, "NH52");
    roadGraph.addRoad(IND, BHO, 195.0, "SH18");
    roadGraph.addRoad(BHO, JAB, 310.0, "NH45");
    roadGraph.addRoad("Jhansi", JAB, 340.0, "NH44");
    roadGraph.addRoad("Jhansi", "Gwalior", 102.0, "NH44");
    roadGraph.addRoad("Gwalior", AGR, 122.0, "NH44");
    roadGraph.addRoad("Jhansi", KAN, 225.0, "NH27");
    roadGraph.addRoad("Jhansi", NAG, 460.0, "NH44");
    roadGraph.addRoad(IND, NAG, 440.0, "NH47");
    roadGraph.addRoad(JAB, BIL, 290.0, "NH45");
    roadGraph.addRoad(BIL, RAI, 115.0, "NH130");
    roadGraph.addRoad(RAI, NAG, 285.0, "NH53");

    // 11. GUJARAT & GOA (NH48 / NH27 / NH47 / NH66 / NH41)
    const GON = "Gondal APMC (Gujarat)";
    const UNJ = "Unjha APMC (Gujarat)";
    const MAH = "Mahuva APMC (Gujarat)";
    const AHM_GJ = "Ahmedabad APMC (Jamalpur)";
    const RJK = "Rajkot APMC (Bedi Mandi)";
    const SUR = "Surat APMC";
    const MAR = "Margao APMC (Goa)";
    const MAP = "Mapusa APMC (Goa)";

    roadGraph.addRoad("Udaipur", AHM_GJ, 260.0, "NH48");
    roadGraph.addRoad(AHM_GJ, UNJ, 95.0, "NH41");
    roadGraph.addRoad(AHM_GJ, RJK, 215.0, "NH47");
    roadGraph.addRoad(RJK, GON, 38.0, "NH27");
    roadGraph.addRoad(GON, MAH, 175.0, "SH25");
    roadGraph.addRoad(AHM_GJ, "Anand Agri Hub", 75.0, "NH48");
    roadGraph.addRoad("Anand Agri Hub", "Vadodara", 45.0, "NH48");
    roadGraph.addRoad("Vadodara", SUR, 152.0, "NH48");
    roadGraph.addRoad(SUR, VAS, 265.0, "NH48");

    roadGraph.addRoad(KOL, "Belagavi APMC", 110.0, "NH48");
    roadGraph.addRoad("Belagavi APMC", MAP, 115.0, "NH748");
    roadGraph.addRoad(MAP, MAR, 45.0, "NH66");
    roadGraph.addRoad(MAR, "Hubballi APMC (Amaragol)", 155.0, "NH67");

    // 12. ODISHA CORRIDORS (NH16 / NH53)
    const CUT = "Cuttack APMC (Chhatra Bazar)";
    const BBS = "Bhubaneswar APMC (Aiginia)";
    const SAM = "Sambalpur APMC (Khetrajpur)";

    roadGraph.addRoad(KOLK, CUT, 415.0, "NH16");
    roadGraph.addRoad("Cuttack Gramya", CUT, 12.0, "Rural Road");
    roadGraph.addRoad(CUT, BBS, 28.0, "NH16");
    roadGraph.addRoad(BBS, SAM, 295.0, "NH55");
    roadGraph.addRoad(SAM, RAI, 280.0, "NH53");
    roadGraph.addRoad(BBS, "Visakhapatnam", 440.0, "NH16");

    // 13. TELANGANA & ANDHRA PRADESH (NH44 / NH163 / NH365 / NH16 / NH65 / NH40)
    const HYD = "Hyderabad APMC (Bowenpally)";
    const WAR = "Warangal APMC (Enmamula)";
    const NIZ = "Nizamabad APMC";
    const KHM = "Khammam APMC";
    const GUN = "Guntur APMC (Andhra Pradesh)";
    const VIJ = "Vijayawada APMC (Gollapudi)";
    const KUR = "Kurnool APMC";
    const TIR = "Tirupati APMC";

    roadGraph.addRoad(NAG, NIZ, 340.0, "NH44");
    roadGraph.addRoad(NIZ, HYD, 175.0, "NH44");
    roadGraph.addRoad(SOL, HYD, 305.0, "NH65");
    roadGraph.addRoad(HYD, WAR, 145.0, "NH163");
    roadGraph.addRoad("Warangal Rural", WAR, 14.0, "MDR");
    roadGraph.addRoad(WAR, KHM, 115.0, "NH365");
    roadGraph.addRoad(KHM, VIJ, 105.0, "NH30");
    roadGraph.addRoad(VIJ, GUN, 34.0, "NH16");
    roadGraph.addRoad("Visakhapatnam", VIJ, 350.0, "NH16");
    roadGraph.addRoad(HYD, KUR, 215.0, "NH44");
    roadGraph.addRoad(KUR, TIR, 350.0, "NH40");
    roadGraph.addRoad(GUN, TIR, 375.0, "NH16");

    // 14. KARNATAKA CORRIDORS (NH48 / NH44 / NH67 / NH167)
    const BLR = "Yeshwanthpur APMC (Bengaluru)";
    const MYS = "Mysuru APMC (Bandipalya)";
    const HUB = "Hubballi APMC (Amaragol)";
    const BEL = "Belagavi APMC";
    const RAI_KA = "Raichur APMC";

    roadGraph.addRoad(BEL, HUB, 98.0, "NH48");
    roadGraph.addRoad(HYD, RAI_KA, 210.0, "NH167");
    roadGraph.addRoad(RAI_KA, HUB, 225.0, "NH67");
    roadGraph.addRoad(HUB, BLR, 412.0, "NH48");
    roadGraph.addRoad(HYD, BLR, 570.0, "NH44");
    roadGraph.addRoad(BLR, MYS, 145.0, "Bengaluru-Mysuru Expy");

    // 15. TAMIL NADU CORRIDORS (NH48 / NH44 / NH544 / NH45 / NH83)
    const CHE = "Chennai APMC (Koyambedu)";
    const MAD = "Madurai APMC (Paravai)";
    const CBE = "Coimbatore APMC (MGR Market)";
    const ERO = "Erode APMC (Perundurai)";
    const SLM = "Salem APMC";

    roadGraph.addRoad(TIR, CHE, 135.0, "NH716");
    roadGraph.addRoad(GUN, CHE, 410.0, "NH16");
    roadGraph.addRoad(BLR, CHE, 345.0, "NH48");
    roadGraph.addRoad(BLR, SLM, 200.0, "NH44");
    roadGraph.addRoad(CHE, SLM, 340.0, "NH48");
    roadGraph.addRoad(SLM, ERO, 65.0, "NH544");
    roadGraph.addRoad(ERO, CBE, 95.0, "NH544");
    roadGraph.addRoad(SLM, "Dindigul", 175.0, "NH44");
    roadGraph.addRoad("Dindigul Rural", "Dindigul", 15.0, "Rural Road");
    roadGraph.addRoad("Dindigul", MAD, 60.0, "NH44");
    roadGraph.addRoad(CHE, "Thanjavur Delta", 340.0, "NH45");
    roadGraph.addRoad("Thanjavur Delta", MAD, 185.0, "NH83");

    // 16. KERALA CORRIDORS (NH544 / NH66 / NH766 / NH85)
    const KOC = "Kochi APMC (Aluva Market)";
    const TVM = "Thiruvananthapuram APMC";
    const CCJ = "Kozhikode APMC (Palayam)";

    roadGraph.addRoad(BLR, "Wayanad Agri Belt", 275.0, "NH766");
    roadGraph.addRoad("Wayanad Agri Belt", CCJ, 85.0, "NH766");
    roadGraph.addRoad(CCJ, KOC, 185.0, "NH66");
    roadGraph.addRoad(CBE, KOC, 190.0, "NH544");
    roadGraph.addRoad(KOC, TVM, 218.0, "MC Road");
    roadGraph.addRoad(MAD, TVM, 260.0, "NH744");
    roadGraph.addRoad(MAD, KOC, 240.0, "NH85");
}

initRoadGraph();

// ==========================================
// 3. HANDCRAFTED SORTING ALGORITHMS
// ==========================================

let qsComparisons = 0;
let qsSwaps = 0;

function handcraftedQuickSort(arr, low = 0, high = arr.length - 1) {
    if (low === 0 && high === arr.length - 1) {
        qsComparisons = 0;
        qsSwaps = 0;
    }
    if (low < high) {
        const pi = partition(arr, low, high);
        handcraftedQuickSort(arr, low, pi - 1);
        handcraftedQuickSort(arr, pi + 1, high);
    }
    if (low === 0 && high === arr.length - 1) {
        arr.forEach((item, idx) => item.rank = idx + 1);
    }
    return arr;
}

function partition(arr, low, high) {
    // Middle element pivot to prevent worst-case degradation
    const mid = low + Math.floor((high - low) / 2);
    swap(arr, mid, high);

    const pivot = arr[high].netProfit;
    let i = low - 1;

    for (let j = low; j < high; j++) {
        qsComparisons++;
        // Descending order: higher profit first
        if (arr[j].netProfit > pivot) {
            i++;
            swap(arr, i, j);
        }
    }
    swap(arr, i + 1, high);
    return i + 1;
}

function swap(arr, i, j) {
    if (i !== j) {
        const temp = arr[i];
        arr[i] = arr[j];
        arr[j] = temp;
        qsSwaps++;
    }
}

let msComparisons = 0;
let msMerges = 0;

function handcraftedMergeSort(arr) {
    msComparisons = 0;
    msMerges = 0;

    function mergeSortRecursive(list) {
        if (list.length <= 1) return list;

        const mid = Math.floor(list.length / 2);
        const left = mergeSortRecursive(list.slice(0, mid));
        const right = mergeSortRecursive(list.slice(mid));

        return merge(left, right);
    }

    function merge(left, right) {
        const result = [];
        let i = 0, j = 0;

        while (i < left.length && j < right.length) {
            msComparisons++;
            if (left[i].netProfit >= right[j].netProfit) {
                result.push(left[i]);
                i++;
            } else {
                result.push(right[j]);
                j++;
            }
            msMerges++;
        }

        while (i < left.length) {
            result.push(left[i]);
            i++;
            msMerges++;
        }
        while (j < right.length) {
            result.push(right[j]);
            j++;
            msMerges++;
        }
        return result;
    }

    const sorted = mergeSortRecursive(arr);
    sorted.forEach((item, idx) => item.rank = idx + 1);
    return sorted;
}

// ==========================================
// 4. HANDCRAFTED BINARY SEARCH TREE (BST)
// ==========================================

class PriceBSTNode {
    constructor(mandiName, district, cropName, price) {
        this.mandiName = mandiName;
        this.district = district;
        this.cropName = cropName;
        this.price = price;
        this.left = null;
        this.right = null;
    }
}

class PriceBST {
    constructor() {
        this.root = null;
    }

    insert(mandiName, district, cropName, price) {
        const newNode = new PriceBSTNode(mandiName, district, cropName, price);
        if (!this.root) {
            this.root = newNode;
            return;
        }

        let curr = this.root;
        while (true) {
            if (price < curr.price) {
                if (!curr.left) {
                    curr.left = newNode;
                    break;
                }
                curr = curr.left;
            } else {
                if (!curr.right) {
                    curr.right = newNode;
                    break;
                }
                curr = curr.right;
            }
        }
    }

    inorder(node = this.root, results = []) {
        if (node) {
            this.inorder(node.left, results);
            results.push(node);
            this.inorder(node.right, results);
        }
        return results;
    }

    findRange(minPrice, maxPrice, node = this.root, results = []) {
        if (!node) return results;

        if (node.price > minPrice) {
            this.findRange(minPrice, maxPrice, node.left, results);
        }
        if (node.price >= minPrice && node.price <= maxPrice) {
            results.push(node);
        }
        if (node.price < maxPrice) {
            this.findRange(minPrice, maxPrice, node.right, results);
        }
        return results;
    }
}

// ==========================================
// 6. 0/1 KNAPSACK DYNAMIC PROGRAMMING
// ==========================================

function solve01Knapsack(lots, capacity) {
    const capUnits = Math.round(capacity * 2);
    if (!Number.isFinite(capacity) || capacity < 10 || capacity > 250 || Math.abs(capacity * 2 - capUnits) > 1e-6) {
        return null;
    }

    const n = lots.length;
    // dp[i][w] = max profit considering first i lots with 0.5-quintal unit limit w
    const dp = Array.from({ length: n + 1 }, () => new Array(capUnits + 1).fill(0));

    for (let i = 1; i <= n; i++) {
        const wtUnits = Math.round(lots[i - 1].weight * 2);
        const val = lots[i - 1].profit;

        for (let w = 1; w <= capUnits; w++) {
            if (val > 0 && wtUnits <= w) {
                dp[i][w] = Math.max(dp[i - 1][w], val + dp[i - 1][w - wtUnits]);
            } else {
                dp[i][w] = dp[i - 1][w];
            }
        }
    }

    const maxProfit = dp[n][capUnits];

    // Backtrack to select items
    const selected = [];
    let w = capUnits;
    let totalWeightUnits = 0;

    for (let i = n; i > 0; i--) {
        if (dp[i][w] !== dp[i - 1][w]) {
            const lot = lots[i - 1];
            const wtUnits = Math.round(lot.weight * 2);
            selected.unshift(lot);
            w -= wtUnits;
            totalWeightUnits += wtUnits;
        }
    }

    const cleanQtl = (units) => Number((units / 2).toFixed(1));
    return {
        capacity: cleanQtl(capUnits),
        totalWeight: cleanQtl(totalWeightUnits),
        remainingCapacity: cleanQtl(capUnits - totalWeightUnits),
        maxProfit,
        selectedLots: selected,
        dpMatrix: dp
    };
}

// ==========================================
// 7. PROFIT CALCULATION CONTROLLER
// ==========================================

let lastRankedResults = [];
let lastOriginVillage = "";
let showAllMandis = false;
const INITIAL_MANDI_LIMIT = 15;
let cardsRenderPending = false;
let tableRenderPending = false;
let mapInitStarted = false;
let mapInitObserver = null;

function createComparisonTableFragment(displayResults, originDisplay) {
    const tableFrag = document.createDocumentFragment();
    displayResults.forEach(r => {
        const isBest = r.rank === 1;
        const row = document.createElement('tr');
        row.setAttribute('data-mandi-id', r.mandi.id);
        if (isBest) row.classList.add('best-row');

        const destName = escapeHtml(r.routePath[r.routePath.length - 1]);
        const fullRoute = r.routePath.map(escapeHtml).join(' → ');
        const originPill = escapeHtml(t('yourLocPill'));
        const routeHtml = r.routePath.length <= 2
            ? `<span class="route-origin-pill">${originPill}</span> <span class="route-sep">→</span> <span class="route-dest-pill">${destName}</span>`
            : `<span class="route-origin-pill">${originPill}</span> <span class="route-sep">→</span> <span class="route-mid">...</span> <span class="route-sep">→</span> <span class="route-dest-pill">${destName}</span>`;

        const tripBadge = r.trips > 1 ? `<div class="text-xs text-muted">${r.trips} ${escapeHtml(t('tripPlur'))}</div>` : '';
        const rowHandlingTitle = escapeHtml(r.crop.category === 'GRAIN' ? t('baggingLbl') : t('spoilageLbl'));

        row.innerHTML = `
            <td class="text-center font-bold">${isBest ? '<span style="color:var(--accent-primary);font-weight:800;">#1</span>' : '#' + r.rank}</td>
            <td>
                <strong>${escapeHtml(r.mandi.name)}</strong>
                <div class="text-xs text-muted">${escapeHtml(r.mandi.district)}, ${escapeHtml(r.mandi.state)}</div>
            </td>
            <td data-field="dist">${r.distanceKm.toFixed(1)} km</td>
            <td data-field="price">₹${r.pricePerQtl.toFixed(2)}</td>
            <td data-field="gross">₹${r.grossRevenue.toLocaleString('en-IN')}</td>
            <td data-field="freight">-₹${r.transportCost.toLocaleString('en-IN')}${tripBadge}</td>
            <td data-field="cess">-₹${r.cessAmount.toLocaleString('en-IN')}<div class="text-xs text-muted">${r.grossRevenue > 0 ? ((r.cessAmount / r.grossRevenue) * 100).toFixed(1) : '0.0'}%${LOGISTICS_CONFIG.includeAdatHandling ? ' Adat+Fee' : ' Cess'}</div></td>
            <td data-field="handling">-₹${r.handlingDeduction.toLocaleString('en-IN')}<div class="text-xs text-muted">${rowHandlingTitle}</div></td>
            <td data-field="net" class="font-bold ${r.netProfit > 0 ? 'text-profit' : 'text-danger'}">
                ₹${r.netProfit.toLocaleString('en-IN')}
            </td>
            <td class="text-xs text-muted route-col" title="${originPill} (${escapeHtml(originDisplay)}): ${fullRoute} (${r.distanceKm.toFixed(1)} km)">
                ${routeHtml}
            </td>
            <td class="action-cell">
                <button type="button" class="btn-table-action" data-row-action="map" title="${escapeHtml(t('btnTraceRoute'))}">🗺️ ${escapeHtml(t('btnMapShort'))}</button>
                <button type="button" class="btn-table-action primary" data-row-action="knap" title="${escapeHtml(t('btnOptTruckShort'))}">${escapeHtml(t('btnTruckShort'))}</button>
            </td>
        `;
        const mapBtn = row.querySelector('[data-row-action="map"]');
        const knapBtn = row.querySelector('[data-row-action="knap"]');
        if (mapBtn) mapBtn.addEventListener('click', (e) => { e.stopPropagation(); connectBestToMap(r.mandi.name); });
        if (knapBtn) knapBtn.addEventListener('click', (e) => { e.stopPropagation(); connectBestToKnapsack(r.mandi.id); });
        row.addEventListener('click', () => highlightPathOnMap(r.routePath, { shouldFitBounds: true }));
        tableFrag.appendChild(row);
    });
    return tableFrag;
}

function createMobileCardsFragment(displayResults) {
    const cardsFrag = document.createDocumentFragment();
    displayResults.forEach(r => {
        const isBest = r.rank === 1;
        const card = document.createElement('div');
        card.className = `mandi-mobile-card ${isBest ? 'best-card' : ''}`;
        card.setAttribute('data-mandi-id', r.mandi.id);
        const cardHandlingLbl = escapeHtml(r.crop.category === 'GRAIN' ? t('baggingLbl') : t('spoilageLbl'));
        const cardRealiz = r.grossRevenue > 0 ? ((r.netProfit / r.grossRevenue) * 100).toFixed(1) : '0.0';
        const escapedRouteSegs = r.routePath.slice(1).map(escapeHtml).join(' <span class="route-sep">→</span> ');

        card.innerHTML = `
            <div class="mandi-card-header">
                <div>
                    <h3 class="mandi-card-title">${escapeHtml(r.mandi.name)}</h3>
                    <span class="text-xs text-muted">${escapeHtml(r.mandi.district)}, ${escapeHtml(r.mandi.state)} • <span dir="ltr">${r.distanceKm.toFixed(1)} km</span>${r.trips > 1 ? ` • ${r.trips} ${escapeHtml(t('tripPlur'))}` : ''}</span>
                </div>
                <span class="mandi-card-rank ${isBest ? 'best-rank' : ''}">${isBest ? escapeHtml(t('bestRankBadge')) : '#' + r.rank}</span>
            </div>
            <div class="mandi-card-net">
                <span class="lbl">${escapeHtml(t('estNetProfitLbl'))}</span>
                <div data-field="net" class="val ${r.netProfit > 0 ? 'text-profit' : 'text-danger'}">₹${r.netProfit.toLocaleString('en-IN')}</div>
            </div>
            <div class="mandi-card-stats">
                <div class="mandi-card-stat">
                    <span class="lbl">${escapeHtml(t('mandiPriceLbl'))}</span>
                    <span class="sub" data-field="price">₹${r.pricePerQtl.toFixed(2)}/qtl</span>
                </div>
                <div class="mandi-card-stat">
                    <span class="lbl">${escapeHtml(t('grossRevLbl'))}</span>
                    <span class="sub" data-field="gross">₹${r.grossRevenue.toLocaleString('en-IN')}</span>
                </div>
                <div class="mandi-card-stat">
                    <span class="lbl">${escapeHtml(t('freightLbl'))}${r.trips > 1 ? ` (${r.trips}x)` : ''}</span>
                    <span class="sub" data-field="freight">-₹${r.transportCost.toLocaleString('en-IN')}</span>
                </div>
                <div class="mandi-card-stat">
                    <span class="lbl">${escapeHtml(t('apmcCessLbl'))}</span>
                    <span class="sub" data-field="cess">-₹${r.cessAmount.toLocaleString('en-IN')}</span>
                </div>
                <div class="mandi-card-stat">
                    <span class="lbl">${cardHandlingLbl}</span>
                    <span class="sub" data-field="handling">-₹${r.handlingDeduction.toLocaleString('en-IN')}</span>
                </div>
                <div class="mandi-card-stat">
                    <span class="lbl">${escapeHtml(t('realizationLbl'))}</span>
                    <span class="sub" data-field="realization">${cardRealiz}%</span>
                </div>
            </div>
            <div class="mandi-card-route">
                <svg style="width:13px;height:13px;margin-right:4px;vertical-align:-2px;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="6" cy="19" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/><circle cx="18" cy="5" r="3"/></svg>
                <span class="route-origin-pill">${escapeHtml(t('yourLocPill'))}</span> <span class="route-sep">→</span> ${escapedRouteSegs}
            </div>
            <div class="mandi-card-actions">
                <button type="button" class="btn-table-action" data-card-action="map">${escapeHtml(t('btnTraceRoute'))}</button>
                <button type="button" class="btn-table-action primary" data-card-action="knap">${escapeHtml(t('btnOptTruckShort'))}</button>
            </div>
        `;
        const mapBtn = card.querySelector('[data-card-action="map"]');
        const knapBtn = card.querySelector('[data-card-action="knap"]');
        if (mapBtn) mapBtn.addEventListener('click', (e) => { e.stopPropagation(); connectBestToMap(r.mandi.name); });
        if (knapBtn) knapBtn.addEventListener('click', (e) => { e.stopPropagation(); connectBestToKnapsack(r.mandi.id); });
        card.addEventListener('click', () => highlightPathOnMap(r.routePath, { shouldFitBounds: true }));
        cardsFrag.appendChild(card);
    });
    return cardsFrag;
}

function updateResultsPaginationUI(totalCount, shownCount) {
    const pagBar = document.getElementById('resultsPaginationBar');
    const countSummary = document.getElementById('resultsCountSummary');
    const toggleAllBtn = document.getElementById('btnToggleAllMandis');
    if (!pagBar || !countSummary || !toggleAllBtn) return;

    if (totalCount > INITIAL_MANDI_LIMIT) {
        pagBar.classList.remove('hidden');
        countSummary.textContent = showAllMandis
            ? t('showingAllFmt').replace('{n}', totalCount)
            : t('showingTopFmt').replace('{k}', shownCount).replace('{n}', totalCount);
        toggleAllBtn.textContent = showAllMandis
            ? t('showTopBtnFmt').replace('{k}', INITIAL_MANDI_LIMIT)
            : t('showAllBtnFmt').replace('{n}', totalCount);
    } else {
        pagBar.classList.add('hidden');
    }
}

function syncActiveResultsView() {
    if (!lastRankedResults || lastRankedResults.length === 0) return;
    const displayResults = showAllMandis ? lastRankedResults : lastRankedResults.slice(0, INITIAL_MANDI_LIMIT);
    const originDisplay = getOriginDisplayName(lastOriginVillage);
    const tableBody = document.getElementById('mandiTableBody');
    const tableWrapper = document.getElementById('tableViewWrapper');
    const cardsWrapper = document.getElementById('cardsViewWrapper');

    if (cardsWrapper && !cardsWrapper.classList.contains('hidden')) {
        cardsWrapper.innerHTML = '';
        cardsWrapper.appendChild(createMobileCardsFragment(displayResults));
        cardsRenderPending = false;
    } else {
        cardsRenderPending = true;
    }

    if (tableBody && (!tableWrapper || !tableWrapper.classList.contains('hidden'))) {
        tableBody.innerHTML = '';
        tableBody.appendChild(createComparisonTableFragment(displayResults, originDisplay));
        tableRenderPending = false;
    } else {
        tableRenderPending = true;
    }

    updateResultsPaginationUI(lastRankedResults.length, displayResults.length);
}

// Fast In-Memory Dijkstra Path Cache for Instant 0ms Calculations
const dijkstraCache = new Map();

function setStaleResultsState(isStale, reasonText = '') {
    const resultsContainer = document.getElementById('resultsContainer');
    if (!resultsContainer) return;
    resultsContainer.classList.toggle('results-stale', Boolean(isStale));
    let banner = document.getElementById('staleResultsBanner');
    if (isStale) {
        if (!banner) {
            banner = document.createElement('div');
            banner.id = 'staleResultsBanner';
            banner.className = 'results-stale-banner';
            banner.setAttribute('role', 'status');
            resultsContainer.prepend(banner);
        }
        banner.textContent = reasonText || t('staleResultsNotice');
        banner.classList.remove('hidden');
    } else if (banner) {
        banner.classList.add('hidden');
    }
}

function calculateNetProfits(options = {}) {
    const isUserAction = Boolean(options && options.isUserAction);
    const isInitial = Boolean(options && options.isInitial);
    const cropId = document.getElementById('cropSelect').value;
    const qtyInputEl = document.getElementById('quantityInput');
    const rawQtyStr = qtyInputEl ? qtyInputEl.value.trim() : '';
    const quantity = parseFloat(rawQtyStr);
    const manualInput = document.getElementById('manualLocationInput');
    const typedOrigin = manualInput ? manualInput.value.trim() : '';
    const errorAlert = document.getElementById('errorAlert');
    const multiTripNotice = document.getElementById('multiTripNotice');
    if (errorAlert) errorAlert.classList.add('hidden');
    if (qtyInputEl) qtyInputEl.removeAttribute('aria-invalid');

    if (!isInitial && manualInput && normalizeLocationQuery(typedOrigin) !== normalizeLocationQuery(currentUserLocation.displayName)) {
        if (!typedOrigin) {
            if (errorAlert) {
                errorAlert.textContent = "Please enter or select your origin location before calculating.";
                errorAlert.classList.remove('hidden');
            }
            setStaleResultsState(true);
            showToast("Please enter or select a valid origin location.", "warning");
            return false;
        }
        const localMatches = searchPanIndiaLocations(typedOrigin, 1);
        if (localMatches.length > 0) {
            const bestMatch = localMatches[0];
            const disp = formatOriginLabel(bestMatch.name, bestMatch.state);
            showAllMandis = false;
            setUserLocation(bestMatch.lat, bestMatch.lng, disp, 'manual', { silent: true, exactNodeName: bestMatch.name });
            if (leafletMap) leafletMap.flyTo([bestMatch.lat, bestMatch.lng], 8, { duration: 1.0 });
            showToast(`Origin updated to ${bestMatch.name}.`, 'success');
        } else {
            if (errorAlert) {
                errorAlert.textContent = `Origin "${typedOrigin}" has not been confirmed. Press Enter to search, pick a suggestion, or choose on the map.`;
                errorAlert.classList.remove('hidden');
            }
            setStaleResultsState(true);
            showToast(`Please confirm origin "${typedOrigin}" by pressing Enter or selecting a suggestion.`, "warning");
            return false;
        }
    }

    const village = document.getElementById('villageSelect').value;
    const vehicleKey = document.getElementById('vehicleSelect').value;
    const sortAlgo = document.getElementById('algoSelect').value;

    if (!rawQtyStr || !Number.isFinite(quantity) || quantity <= 0 || quantity > 1000) {
        if (errorAlert) {
            errorAlert.textContent = t('qtyErrorInvalid');
            errorAlert.classList.remove('hidden');
        }
        if (qtyInputEl) {
            qtyInputEl.setAttribute('aria-invalid', 'true');
            if (isUserAction) qtyInputEl.focus();
        }
        if (multiTripNotice) multiTripNotice.classList.add('hidden');
        setStaleResultsState(true);
        return false;
    }

    setStaleResultsState(false);

    const crop = CROPS[cropId];
    const vehicle = VEHICLES[vehicleKey];
    const trips = Math.ceil(quantity / vehicle.capacity);

    if (multiTripNotice) {
        if (quantity > vehicle.capacity) {
            const totalFixed = vehicle.fixedCost * trips;
            multiTripNotice.innerHTML = `<strong>Multi-Trip Load Notice:</strong> ${escapeHtml(quantity)} qtl exceeds <strong>${escapeHtml(vehicle.name)}</strong> single-trip limit (${vehicle.capacity} qtl). Freight includes <strong>${trips} trips</strong> (base loading charge ₹${vehicle.fixedCost.toLocaleString('en-IN')} × ${trips} = ₹${totalFixed.toLocaleString('en-IN')}). Switch to a larger vehicle to cut per-quintal cost.`;
            multiTripNotice.classList.remove('hidden');
        } else {
            multiTripNotice.classList.add('hidden');
        }
    }

    // 1. Fast memoized Dijkstra shortest path lookup
    let paths;
    if (dijkstraCache.has(village)) {
        paths = dijkstraCache.get(village);
    } else {
        paths = roadGraph.computeShortestPaths(village);
        dijkstraCache.set(village, paths);
    }
    const evaluations = [];

    for (const [mandiId, mandi] of Object.entries(MANDIS)) {
        const pathObj = paths[mandi.name];
        if (!pathObj) continue;

        const distanceKm = pathObj.distance;
        const econ = computeFreightAndFees(distanceKm, quantity, vehicle, crop, mandi);

        evaluations.push({
            mandi,
            crop,
            vehicle,
            trips: econ.trips,
            quantity,
            distanceKm,
            routePath: pathObj.path,
            pricePerQtl: econ.pricePerQtl,
            grossRevenue: econ.grossRevenue,
            transportCost: econ.transportCost,
            tollCost: econ.tollCost,
            effectiveRatePerKm: econ.effectiveRatePerKm,
            adatCost: econ.adatCost,
            labourCost: econ.labourCost,
            buyerCess: econ.buyerCess,
            cessAmount: econ.cessAmount,
            transitLoss: econ.transitLoss,
            bagPackingCost: econ.bagPackingCost,
            handlingDeduction: econ.handlingDeduction,
            netProfit: econ.netProfit
        });
    }

    // 2. Sort by Net Profit (Descending)
    let sortedResults;
    const startTime = performance.now();
    if (sortAlgo === "MERGE") {
        sortedResults = handcraftedMergeSort(evaluations);
    } else {
        sortedResults = handcraftedQuickSort(evaluations);
    }
    const execTime = (performance.now() - startTime).toFixed(3);

    lastRankedResults = sortedResults;
    lastOriginVillage = village;

    // 3. Render Results to UI with batch DocumentFragment
    renderResults(sortedResults, village, sortAlgo, execTime, isUserAction);

    // 4. Keep Truck Load Planner synced with active #1 recommended mandi (unless user pinned another)
    if (!knapUserPinnedMandi && sortedResults.length > 0) {
        activeKnapsackMandiId = sortedResults[0].mandi.id;
    }
    if (typeof syncKnapsackWithActiveState === 'function') {
        syncKnapsackWithActiveState();
    }

    // 5. Update Road Graph route line (without overriding user's zoom or pan)
    if (sortedResults.length > 0 && !isInitial) {
        highlightPathOnMap(sortedResults[0].routePath, { shouldFitBounds: false });
    }
    return true;
}

function renderBestAndInsight(results) {
    const bestHero = document.getElementById('bestMandiHero');
    const farmerInsight = document.getElementById('farmerInsightCard');
    if (!bestHero || !results || !results.length) return;

    const best = results[0];
    const nearest = [...results].sort((a, b) => a.distanceKm - b.distanceKm)[0];
    const extraProfit = (best.netProfit - nearest.netProfit);

    const realizationPct = best.grossRevenue > 0 ? ((best.netProfit / best.grossRevenue) * 100).toFixed(1) : 0;
    const handlingLabel = best.crop.category === 'GRAIN' ? t('baggingLbl') : t('spoilageLbl');
    const cessPctStr = (best.mandi.cess * 100).toFixed(1);
    const tripsLabel = `${best.trips} ${best.trips > 1 ? t('tripPlur') : t('tripSing')}`;
    const escapedBestRoute = best.routePath.slice(1).map(escapeHtml).join(' <span class="route-sep">→</span> ');

    bestHero.innerHTML = `
        <div class="best-badge">
            <svg style="width:14px;height:14px;margin-right:5px;flex-shrink:0;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.45 1-1 1H7c-.55 0-1-.45-1-1v-2.34"/><path d="M14 14.66V17c0 .55.45 1 1 1h2c.55 0 1-.45 1-1v-2.34"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>
            ${t('bestOptionBadge')}
        </div>
        <div class="best-content-grid">
            <div class="best-info">
                <h3 class="best-mandi-name">${escapeHtml(best.mandi.name)}</h3>
                <p class="best-mandi-sub">${escapeHtml(best.mandi.district)}, ${escapeHtml(best.mandi.state)} • ${t('shortDistLbl')} <strong dir="ltr">${best.distanceKm.toFixed(1)} km</strong> • ${tripsLabel}</p>
                <div class="best-route-pill">
                    <svg style="width:14px;height:14px;margin-right:5px;vertical-align:-2px;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="6" cy="19" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/><circle cx="18" cy="5" r="3"/></svg>
                    <span class="route-origin-pill">${escapeHtml(t('yourLocPill'))}</span> <span class="route-sep">→</span> ${escapedBestRoute}
                </div>
                <div class="best-actions-bar">
                    <button type="button" class="btn btn-primary best-action-btn" data-best-action="knap">
                        <svg class="btn-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="14" x="3" y="6" rx="2"/><path d="M3 10h18"/><path d="M8 2v4"/><path d="M16 2v4"/></svg>
                        <span>${escapeHtml(t('btnOptimizeTruck'))}</span>
                    </button>
                    <button type="button" class="btn btn-outline best-action-btn" data-best-action="map">
                        <svg class="btn-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" x2="9" y1="3" y2="18"/><line x1="15" x2="15" y1="6" y2="21"/></svg>
                        <span>${escapeHtml(t('btnTraceHighway'))} (<span dir="ltr">${best.distanceKm.toFixed(0)} km</span>)</span>
                    </button>
                </div>
            </div>
            <div class="best-stats" data-best-mandi-id="${best.mandi.id}">
                <div class="stat-box main-stat">
                    <span class="stat-label">${t('netProfitHeader')}</span>
                    <span class="stat-value" data-best-field="net">₹${best.netProfit.toLocaleString('en-IN')}</span>
                    <span class="realization-tag" data-best-field="realization"><span dir="ltr">${realizationPct}%</span> ${escapeHtml(t('realizationLbl'))}</span>
                </div>
                <div class="stat-mini-grid">
                    <div class="stat-box">
                        <span class="stat-label">${t('priceHeader')}</span>
                        <span class="stat-sub" data-best-field="price">₹${best.pricePerQtl.toFixed(2)} / qtl</span>
                    </div>
                    <div class="stat-box">
                        <span class="stat-label">${t('grossHeader')}</span>
                        <span class="stat-sub" data-best-field="gross">₹${best.grossRevenue.toLocaleString('en-IN')}</span>
                    </div>
                    <div class="stat-box">
                        <span class="stat-label">${t('transportHeader')}</span>
                        <span class="stat-sub" data-best-field="freight">-₹${best.transportCost.toLocaleString('en-IN')}</span>
                    </div>
                    <div class="stat-box">
                        <span class="stat-label">${LOGISTICS_CONFIG.includeAdatHandling ? 'Adat + Hamali/Tolai' : 'APMC Fees'}</span>
                        <span class="stat-sub" data-best-field="cess">-₹${best.cessAmount.toLocaleString('en-IN')}</span>
                    </div>
                    <div class="stat-box">
                        <span class="stat-label">${escapeHtml(handlingLabel)}</span>
                        <span class="stat-sub" data-best-field="handling">-₹${best.handlingDeduction.toLocaleString('en-IN')}</span>
                    </div>
                </div>
                <div class="best-formula-note" data-best-field="formula">
                    ${escapeHtml(t('formulaGrossLbl'))} <span dir="ltr">₹${best.grossRevenue.toLocaleString('en-IN')}</span> − ${escapeHtml(t('formulaFreightLbl'))} <span dir="ltr">₹${best.transportCost.toLocaleString('en-IN')}</span> − ${LOGISTICS_CONFIG.includeAdatHandling ? 'Adat+Fee' : escapeHtml(t('formulaCessLbl'))} <span dir="ltr">₹${best.cessAmount.toLocaleString('en-IN')}</span> − ${escapeHtml(handlingLabel)} <span dir="ltr">₹${best.handlingDeduction.toLocaleString('en-IN')}</span> = <strong dir="ltr">₹${best.netProfit.toLocaleString('en-IN')}</strong>
                </div>
            </div>
        </div>
    `;
    const bestKnapBtn = bestHero.querySelector('[data-best-action="knap"]');
    const bestMapBtn = bestHero.querySelector('[data-best-action="map"]');
    if (bestKnapBtn) bestKnapBtn.addEventListener('click', () => connectBestToKnapsack(best.mandi.id));
    if (bestMapBtn) bestMapBtn.addEventListener('click', () => connectBestToMap(best.mandi.name));

    if (farmerInsight) {
        if (nearest.mandi.id !== best.mandi.id && extraProfit > 0) {
            farmerInsight.classList.remove('hidden');
            farmerInsight.innerHTML = `
                <div class="insight-icon" style="display:flex;align-items:center;">
                    <svg style="width:20px;height:20px;color:var(--accent-mandi);" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="9" x2="15" y1="18" y2="18"/><line x1="10" x2="14" y1="22" y2="22"/><path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14"/></svg>
                </div>
                <div class="insight-text">
                    <strong>${t('farmerInsightTitle')}:</strong>
                    ${t('farmerInsightText')} <span class="profit-highlight" dir="ltr">₹${Math.round(extraProfit).toLocaleString('en-IN')}</span>
                    — ${escapeHtml(t('insightComparedNearest'))} <span dir="ltr">(${escapeHtml(nearest.mandi.name)}, ${nearest.distanceKm.toFixed(1)} km)</span>, ${escapeHtml(t('insightAfterFreight'))}
                </div>
            `;
        } else {
            farmerInsight.classList.add('hidden');
        }
    }
}

function renderResults(results, village, algo, execTime, isUserAction = false) {
    const resultsContainer = document.getElementById('resultsContainer');
    const tableBody = document.getElementById('mandiTableBody');
    const bestHero = document.getElementById('bestMandiHero');

    resultsContainer.classList.remove('hidden');

    if (results.length === 0) {
        tableBody.innerHTML = '';
        bestHero.innerHTML = `<p class="p-4 text-center">No reachable mandis found from ${escapeHtml(village)}.</p>`;
        const pagBar = document.getElementById('resultsPaginationBar');
        if (pagBar) pagBar.classList.add('hidden');
        return;
    }

    const originDisplay = getOriginDisplayName(village);
    renderBestAndInsight(results);

    // Populate active view cleanly with Top-15 pagination (defer full 109 DOM nodes until expanded)
    const displayResults = showAllMandis ? results : results.slice(0, INITIAL_MANDI_LIMIT);
    const tableWrapper = document.getElementById('tableViewWrapper');
    const cardsWrapper = document.getElementById('cardsViewWrapper');

    if (cardsWrapper && !cardsWrapper.classList.contains('hidden')) {
        cardsWrapper.innerHTML = '';
        cardsWrapper.appendChild(createMobileCardsFragment(displayResults));
        cardsRenderPending = false;
    } else {
        cardsRenderPending = true;
    }

    if (!tableWrapper || !tableWrapper.classList.contains('hidden')) {
        tableBody.innerHTML = '';
        tableBody.appendChild(createComparisonTableFragment(displayResults, originDisplay));
        tableRenderPending = false;
    } else {
        tableRenderPending = true;
    }

    updateResultsPaginationUI(results.length, displayResults.length);

    // Update Benchmark Card
    document.getElementById('benchAlgoName').textContent = algo === "MERGE" ? "Highest Profit First (Balanced Mode)" : "Highest Profit First (Fast Mode)";
    document.getElementById('benchComps').textContent = algo === "MERGE" ? msComparisons : qsComparisons;
    document.getElementById('benchSwaps').textContent = algo === "MERGE" ? `${msMerges} merges` : `${qsSwaps} swaps`;
    document.getElementById('benchTime').textContent = `${execTime} ms`;

    // Only scroll into view when explicitly triggered by farmer user action
    if (isUserAction) {
        resultsContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

// ==========================================
// 8. REAL GEOGRAPHIC MAP OF INDIA (LEAFLET.JS)
// ==========================================

let leafletMap = null;
let currentTileLayer = null;
let currentTileKey = 'voyager';
let highwayLayerGroup = null;
let markersLayerGroup = null;
let activeRoutePolyline = null;
let activeRouteGlowPolyline = null;
let mapMarkerElements = new Map();

const TILE_PROVIDERS = {
    // 1. Streets (OpenStreetMap Humanitarian / HOT) - Completely free, no API key or watermarks
    voyager: {
        url: 'https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png',
        maxZoom: 19,
        subdomains: 'abc',
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors, Tiles style by <a href="https://www.hotosm.org/" target="_blank" rel="noopener noreferrer">Humanitarian OpenStreetMap Team</a>'
    },
    // Alias for explicit 'streets' key
    streets: {
        url: 'https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png',
        maxZoom: 19,
        subdomains: 'abc',
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors, Tiles style by <a href="https://www.hotosm.org/" target="_blank" rel="noopener noreferrer">Humanitarian OpenStreetMap Team</a>'
    },
    // Standard OpenStreetMap fallback option
    standardOsm: {
        url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
        maxZoom: 19,
        subdomains: 'abc',
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors'
    },
    // 2. Night / Dark (Esri World Dark Gray Canvas) - Free public REST service, no API key, clean night styling
    dark: {
        url: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}',
        maxZoom: 16,
        subdomains: '',
        attribution: 'Tiles &copy; Esri &mdash; Esri, DeLorme, NAVTEQ'
    },
    // 3. Satellite (Esri World Imagery) - Free public satellite tiles, high resolution, no API key
    satellite: {
        url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        maxZoom: 19,
        subdomains: '',
        attribution: 'Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community'
    }
};

function ensureMapInitialized() {
    if (leafletMap || mapInitStarted) return;
    mapInitStarted = true;
    if (mapInitObserver) {
        mapInitObserver.disconnect();
        mapInitObserver = null;
    }
    initLeafletMap();
}

function syncMapAttribution(provider) {
    const attrBar = document.getElementById('mapAttributionBar');
    if (attrBar && provider && provider.attribution) {
        attrBar.innerHTML = `<a href="https://leafletjs.com" target="_blank" rel="noopener noreferrer">Leaflet</a> · ${provider.attribution}`;
    }
}

function createTileLayerWithFallback(provider) {
    let errorCount = 0;
    let didFallback = false;
    syncMapAttribution(provider);
    const layer = L.tileLayer(provider.url, {
        attribution: provider.attribution,
        maxZoom: provider.maxZoom || 19,
        subdomains: provider.subdomains || 'abc'
    });
    layer.on('tileerror', () => {
        errorCount += 1;
        if (!didFallback && errorCount >= 3 && TILE_PROVIDERS.standardOsm && provider.url !== TILE_PROVIDERS.standardOsm.url) {
            didFallback = true;
            if (leafletMap && currentTileLayer === layer) {
                leafletMap.removeLayer(layer);
                const fallback = TILE_PROVIDERS.standardOsm;
                syncMapAttribution(fallback);
                currentTileLayer = L.tileLayer(fallback.url, {
                    attribution: fallback.attribution,
                    maxZoom: fallback.maxZoom || 19,
                    subdomains: fallback.subdomains || 'abc'
                }).addTo(leafletMap);
                currentTileLayer.bringToBack();
            }
        }
    });
    return layer;
}

function initLeafletMap() {
    const mapEl = document.getElementById('indiaLeafletMap');
    if (!mapEl || leafletMap) return;

    const placeholderEl = document.getElementById('mapInitPlaceholder');

    if (typeof L === 'undefined') {
        mapEl.innerHTML = '<div style="padding:2rem;text-align:center;color:var(--text-muted);font-size:var(--text-sm);">Interactive GIS map tiles require network access to load Leaflet. Profit ranking, highway shortest-path distances, and truck payload optimization remain fully operational.</div>';
        return;
    }

    if (placeholderEl) placeholderEl.remove();

    // Ensure Leaflet popups always leave comfortable margin below top/bottom controls
    if (L.Popup && L.Popup.prototype && L.Popup.prototype.options) {
        L.Popup.prototype.options.autoPanPaddingTopLeft = L.point(24, 34);
        L.Popup.prototype.options.autoPanPaddingBottomRight = L.point(24, 24);
    }

    // Center on India [21.5, 78.5], initial zoom 5
    leafletMap = L.map('indiaLeafletMap', {
        center: [21.5, 78.5],
        zoom: 5,
        minZoom: 4,
        maxZoom: 19,
        scrollWheelZoom: true,
        attributionControl: false
    });

    const isDarkTheme = document.documentElement.getAttribute('data-theme') === 'dark';
    const initialTileKey = isDarkTheme ? 'dark' : 'voyager';
    const initialProvider = TILE_PROVIDERS[initialTileKey];
    currentTileKey = initialTileKey;

    currentTileLayer = createTileLayerWithFallback(initialProvider).addTo(leafletMap);
    currentTileLayer.bringToBack();

    const btnVoyagerInit = document.getElementById('btnLayerVoyager');
    const btnDarkInit = document.getElementById('btnLayerDark');
    const btnSatelliteInit = document.getElementById('btnLayerSatellite');
    if (btnVoyagerInit) btnVoyagerInit.classList.toggle('active', initialTileKey === 'voyager');
    if (btnDarkInit) btnDarkInit.classList.toggle('active', initialTileKey === 'dark');
    if (btnSatelliteInit) btnSatelliteInit.classList.toggle('active', initialTileKey === 'satellite');

    highwayLayerGroup = L.layerGroup().addTo(leafletMap);
    markersLayerGroup = (typeof L.markerClusterGroup === 'function')
        ? L.markerClusterGroup({ maxClusterRadius: 48, spiderfyOnMaxZoom: true, showCoverageOnHover: false, chunkedLoading: true }).addTo(leafletMap)
        : L.layerGroup().addTo(leafletMap);

    // Draw all highway links & markers
    renderHighwayNetwork();
    renderMapMarkers();
    initMapMandiSearch();

    // Delegated popup button clicks & viewport safeguard (avoids inline HTML event handlers)
    leafletMap.on('popupopen', (e) => {
        const popupEl = e.popup ? e.popup.getElement() : null;
        if (!popupEl) return;
        const scrollRegion = popupEl.querySelector('.leaflet-popup-content');
        if (scrollRegion) {
            scrollRegion.setAttribute('tabindex', '0');
            scrollRegion.setAttribute('aria-label', 'Mandi details and auction rates');
        }
        const targetBtn = popupEl.querySelector('[data-popup-action="select-mandi"]');
        if (targetBtn) {
            targetBtn.addEventListener('click', () => selectDestinationMandi(targetBtn.getAttribute('data-mandi-name')));
        }
        const villageBtn = popupEl.querySelector('[data-popup-action="select-village"]');
        if (villageBtn) {
            villageBtn.addEventListener('click', () => selectOriginVillage(villageBtn.getAttribute('data-village-name')));
        }
        requestAnimationFrame(() => {
            const mapContainer = document.getElementById('indiaLeafletMap');
            if (!mapContainer || !leafletMap || !popupEl.isConnected) return;
            const pr = popupEl.getBoundingClientRect();
            const mr = mapContainer.getBoundingClientRect();
            const overflowTop = (mr.top + 14) - pr.top;
            const overflowLeft = (mr.left + 12) - pr.left;
            const overflowRight = pr.right - (mr.right - 12);
            const panY = overflowTop > 0 ? -Math.ceil(overflowTop) : 0;
            const panX = overflowLeft > 0 ? -Math.ceil(overflowLeft) : (overflowRight > 0 ? Math.ceil(overflowRight) : 0);
            if (panX !== 0 || panY !== 0) {
                leafletMap.panBy([panX, panY], { animate: false });
            }
        });
    });

    // Map click handler for picking farm location on map
    leafletMap.on('click', (e) => {
        if (!isMapPickingMode) return;
        const { lat, lng } = e.latlng;
        const nearest = findNearestRoadNodes(lat, lng, 1)[0];
        const placeName = nearest ? `near ${nearest.name} (${nearest.state || ''})` : `Farm (${lat.toFixed(2)}°, ${lng.toFixed(2)}°)`;
        setUserLocation(lat, lng, `📍 Your Location (${placeName})`, 'map');
        endMapPickMode();
        showToast(`Farm origin set to ${placeName}. Mandi routes updated.`, 'success');
    });

    if (lastRankedResults && lastRankedResults.length > 0) {
        highlightPathOnMap(lastRankedResults[0].routePath, { shouldFitBounds: false });
    }

    // Invalidate size after layout settles
    setTimeout(() => {
        if (leafletMap) leafletMap.invalidateSize();
    }, 250);
}

function switchMapLayer(key) {
    ensureMapInitialized();
    const targetKey = (key === 'streets') ? 'voyager' : key;
    if (!leafletMap || !TILE_PROVIDERS[targetKey] || currentTileKey === targetKey) return;

    if (currentTileLayer) {
        leafletMap.removeLayer(currentTileLayer);
    }

    const provider = TILE_PROVIDERS[targetKey];
    currentTileLayer = createTileLayerWithFallback(provider).addTo(leafletMap);

    // Guarantee the base layer stays beneath highway network, markers, and Dijkstra route polylines
    currentTileLayer.bringToBack();

    currentTileKey = targetKey;

    // Update button states
    const btnVoyager = document.getElementById('btnLayerVoyager');
    const btnDark = document.getElementById('btnLayerDark');
    const btnSatellite = document.getElementById('btnLayerSatellite');

    if (btnVoyager) btnVoyager.classList.toggle('active', targetKey === 'voyager');
    if (btnDark) btnDark.classList.toggle('active', targetKey === 'dark');
    if (btnSatellite) btnSatellite.classList.toggle('active', targetKey === 'satellite');
}

function focusMapView(mode) {
    ensureMapInitialized();
    if (!leafletMap) return;

    document.querySelectorAll('.map-toggle-btn').forEach(b => b.classList.remove('active'));

    if (mode === 'india') {
        const btn = document.getElementById('btnViewAllIndia');
        if (btn) btn.classList.add('active');
        leafletMap.flyTo([22.5, 78.9], 5, { duration: 1.2 });
    } else if (mode === 'maharashtra') {
        const btn = document.getElementById('btnViewMaharashtra');
        if (btn) btn.classList.add('active');
        leafletMap.flyTo([19.2, 75.0], 7, { duration: 1.2 });
    } else if (mode === 'route') {
        const btn = document.getElementById('btnFocusRoute');
        if (btn) btn.classList.add('active');
        if (activeRoutePolyline) {
            leafletMap.fitBounds(activeRoutePolyline.getBounds(), { padding: [50, 50], maxZoom: 11 });
        }
    }
}

function renderHighwayNetwork() {
    if (!highwayLayerGroup) return;
    highwayLayerGroup.clearLayers();

    const drawnRoads = new Set();

    for (const [uName, edges] of roadGraph.adjList.entries()) {
        const uCoords = getNodeCoords(uName);
        if (!uCoords) continue;

        for (const edge of edges) {
            const vName = edge.dest;
            const vCoords = getNodeCoords(vName);
            if (!vCoords) continue;

            const key = [uName, vName].sort().join('--');
            if (drawnRoads.has(key)) continue;
            drawnRoads.add(key);

            const isNational = edge.roadType.startsWith("NH") || edge.roadType.includes("Expressway") || edge.roadType.includes("Road");
            const polyline = L.polyline(
                [[uCoords.lat, uCoords.lng], [vCoords.lat, vCoords.lng]],
                {
                    color: isNational ? '#475569' : '#64748b',
                    weight: isNational ? 2.5 : 1.8,
                    opacity: 0.65,
                    dashArray: isNational ? null : '4, 4'
                }
            );
            polyline.bindTooltip(`${escapeHtml(uName)} ↔ ${escapeHtml(vName)} (${edge.dist} km, ${escapeHtml(edge.roadType)})`, {
                sticky: true,
                className: 'highway-tooltip'
            });
            highwayLayerGroup.addLayer(polyline);
        }
    }
}

// ==========================================
// 8.1 REAL-TIME LIVE COMMODITY FEED & TICKER
// ==========================================

const CROP_DISPLAY_NAMES = {
    ONION: 'Onion',
    TOMATO: 'Tomato',
    POTATO: 'Potato',
    SOYBEAN: 'Soybean',
    WHEAT: 'Wheat',
    COTTON: 'Cotton'
};

// Store trend data: key = `${mandiName}_${cropKey}`, value = { delta: number, trendClass: 'up'|'down'|'flat', trendText: string }
const livePriceTrends = new Map();

function getMandiCropTrend(mandiName, cropKey) {
    const m = Object.values(MANDIS).find(x => x.name === mandiName);
    const crop = CROPS[cropKey];
    if (m && m.liveMeta && m.liveMeta[cropKey]) {
        const meta = m.liveMeta[cropKey];
        return { delta: 0, trendClass: 'up', trendText: `LIVE ${meta.arrivalDate || ''}`.trim() };
    }
    if (m && crop && crop.msp2026 && m.prices && m.prices[cropKey]) {
        const diff = Math.round(m.prices[cropKey] - crop.msp2026);
        if (diff > 0) return { delta: diff, trendClass: 'up', trendText: `+₹${diff} vs MSP` };
        if (diff < 0) return { delta: diff, trendClass: 'down', trendText: `-₹${Math.abs(diff)} vs MSP` };
        return { delta: 0, trendClass: 'flat', trendText: `= MSP` };
    }
    return { delta: 0, trendClass: 'flat', trendText: 'Dec 2026' };
}

function normalizeMarketToken(str) {
    return String(str || '')
        .toLowerCase()
        .replace(/apmc|mandi|market|yard|bazar|samiti|\(.*?\)/g, ' ')
        .replace(/[^a-z0-9]+/g, ' ')
        .trim();
}

function applyLiveAgmarknetRecords(records) {
    let updatedMandis = 0;
    const mandiList = Object.values(MANDIS);
    const updatedItems = [];
    const seen = new Set();

    for (const rec of records) {
        const rMarket = normalizeMarketToken(rec.market);
        const rDist = normalizeMarketToken(rec.district);
        const rState = normalizeMarketToken(rec.state);
        if (!rec.cropKey || !rec.modalPrice) continue;

        let match = mandiList.find(m => {
            const mState = normalizeMarketToken(m.state);
            if (rState && mState && rState !== mState) return false;
            const mName = normalizeMarketToken(m.name);
            return rMarket && (mName.includes(rMarket) || rMarket.includes(mName));
        });
        if (!match && rDist) {
            match = mandiList.find(m => {
                const mState = normalizeMarketToken(m.state);
                if (rState && mState && rState !== mState) return false;
                return normalizeMarketToken(m.district) === rDist;
            });
        }
        if (!match) continue;

        match.prices[rec.cropKey] = Math.round(rec.modalPrice);
        if (!match.liveMeta) match.liveMeta = {};
        match.liveMeta[rec.cropKey] = {
            source: 'live-agmarknet',
            arrivalDate: rec.arrivalDate || '',
            minPrice: rec.minPrice,
            maxPrice: rec.maxPrice,
            modalPrice: rec.modalPrice,
            variety: rec.variety || ''
        };
        const k = `${match.id}_${rec.cropKey}`;
        if (!seen.has(k)) {
            seen.add(k);
            updatedMandis++;
            updatedItems.push({ mandiId: match.id, mandiName: match.name, cropKey: rec.cropKey, price: match.prices[rec.cropKey] });
        }
    }
    return { updatedMandis, updatedItems };
}

function updateDataStatusUI() {
    const badge = document.getElementById('tickerStatusBadge');
    const dot = document.getElementById('tickerStatusDot');
    const statusText = document.getElementById('tickerStatusText');
    const lastUpdate = document.getElementById('tickerLastUpdate');
    const resultsBadge = document.getElementById('resultsSourceBadge');
    const resultsNote = document.getElementById('resultsIndicativeText');
    const bannerCopy = document.getElementById('dataStatusCopy');
    const isLive = BENCHMARK_META.mode === 'live-agmarknet';

    if (badge) {
        badge.classList.toggle('live-connected-badge', isLive);
        badge.classList.toggle('benchmark-mode-badge', !isLive);
    }
    if (dot) {
        dot.classList.toggle('live-dot-green', isLive);
        dot.classList.toggle('benchmark-dot', !isLive);
    }
    if (statusText) {
        statusText.textContent = isLive ? 'LIVE • AGMARKNET GOV.IN' : 'BENCHMARK • DEC 2026';
    }
    if (lastUpdate) {
        lastUpdate.textContent = isLive
            ? `Updated: ${BENCHMARK_META.arrivalDate || 'Today'} • ${BENCHMARK_META.matchedLiveCount} live quotes`
            : 'GoI MSP 2026–27 & Spot Freight';
    }
    if (resultsBadge) {
        resultsBadge.textContent = isLive
            ? `Live Agmarknet (${BENCHMARK_META.matchedLiveCount} matched)`
            : 'Benchmark: Dec 2026 MSP + Spot FTL';
    }
    if (resultsNote) {
        resultsNote.textContent = isLive
            ? `Live Government of India Agmarknet modal prices active (${BENCHMARK_META.arrivalDate || 'latest available'}). Non-reporting mandis retain Dec 2026 benchmark values. Verify bids before dispatch.`
            : 'Loaded with cited GoI MSP 2026–27 (desagri.gov.in), Dec 2026 Agmarknet benchmarks, APMC fee schedules, and 2026 FTL truck spot rates. Connect a free data.gov.in key for daily live quotes.';
    }
    if (bannerCopy) {
        bannerCopy.innerHTML = isLive
            ? `<strong>Live Government Data Connected:</strong> Streaming daily APMC auction modal prices from <strong>Agmarknet (data.gov.in)</strong> — <strong>${BENCHMARK_META.matchedLiveCount}</strong> mandi-crop quotes matched (${escapeHtml(BENCHMARK_META.arrivalDate || 'latest')}). Real 2026 FTL freight &amp; APMC fee math active.`
            : `<strong>Verified Benchmark Mode:</strong> Loaded with published <strong>GoI MSP 2026–27</strong> (<code>desagri.gov.in</code>), <strong>Agmarknet Dec 2026</strong> modal references, <strong>Maharashtra APMC</strong> fee schedules (<code>apmclasalgaon.com</code>), and <strong>2026 Indian FTL truck spot rates</strong>. Connect a free <code>data.gov.in</code> key for live daily government auction quotes.`;
    }
}

async function syncLiveAgmarknetPrices(explicitKey = null) {
    const savedKey = explicitKey !== null
        ? explicitKey
        : (() => { try { return localStorage.getItem(BENCHMARK_META.storageKeyApi) || ''; } catch (e) { return ''; } })();

    const headers = {};
    if (savedKey) headers['x-data-gov-key'] = savedKey;

    try {
        const res = await fetch('/api/mandi-prices?limit=1000', { headers, cache: 'no-store' });
        if (!res.ok) {
            let errMsg = `HTTP ${res.status}`;
            try { const d = await res.json(); if (d && d.error) errMsg = d.error; } catch (e) {}
            return { ok: false, error: errMsg };
        }
        const data = await res.json();
        if (data && data.connected && Array.isArray(data.records) && data.records.length > 0) {
            const { updatedMandis, updatedItems } = applyLiveAgmarknetRecords(data.records);
            BENCHMARK_META.mode = 'live-agmarknet';
            BENCHMARK_META.arrivalDate = data.arrivalDate || 'Latest';
            BENCHMARK_META.matchedLiveCount = updatedMandis;
            updateDataStatusUI();
            updateLiveTickerUI(updatedItems);
            updateActiveMapPopupPrices();
            calculateNetProfits({ isInitial: true });
            return { ok: true, connected: true, matched: updatedMandis, fetched: data.records.length, arrivalDate: data.arrivalDate };
        }
        BENCHMARK_META.mode = 'benchmark';
        BENCHMARK_META.matchedLiveCount = 0;
        updateDataStatusUI();
        return { ok: true, connected: false, message: data?.message || 'Using Dec 2026 benchmark dataset.' };
    } catch (e) {
        return { ok: false, error: 'Offline or static preview — using cited Dec 2026 benchmarks.' };
    }
}

let liveFeedIntervalId = null;

function toggleTickerPause() {
    const track = document.getElementById('tickerTrack');
    const btn = document.getElementById('tickerPauseBtn');
    if (!track || !btn) return;

    const isPaused = track.classList.toggle('ticker-paused');
    btn.setAttribute('aria-pressed', isPaused ? 'true' : 'false');
    btn.setAttribute('aria-label', isPaused ? 'Resume ticker animation' : 'Pause ticker animation');
    btn.setAttribute('title', isPaused ? 'Resume ticker animation' : 'Pause ticker animation');
    btn.innerHTML = isPaused
        ? '<svg class="btn-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="5 3 19 12 5 21 5 3"/></svg>'
        : '<svg class="btn-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>';
}

function initLiveMarketFeed() {
    if (liveFeedIntervalId) {
        clearInterval(liveFeedIntervalId);
        liveFeedIntervalId = null;
    }
    loadLogisticsPrefs();
    updateDataStatusUI();
    updateLiveTickerUI();

    const pauseBtn = document.getElementById('tickerPauseBtn');
    if (pauseBtn && !pauseBtn._listenerBound) {
        pauseBtn.addEventListener('click', toggleTickerPause);
        pauseBtn._listenerBound = true;
    }

    // Attempt real server-side or saved-key Agmarknet fetch (zero fake random ticks)
    syncLiveAgmarknetPrices();
}

function updateChangedResultsInPlace(updatedItems) {
    if (!lastRankedResults || !lastRankedResults.length || !updatedItems.length) return;
    const activeCropId = document.getElementById('cropSelect') ? document.getElementById('cropSelect').value : null;
    if (!activeCropId) return;

    const relevantUpdates = updatedItems.filter(u => u.cropKey === activeCropId);
    if (!relevantUpdates.length) return;

    const prevOrder = lastRankedResults.map(r => r.mandi.id);
    const prevBestId = prevOrder[0];

    for (const upd of relevantUpdates) {
        const resultObj = lastRankedResults.find(r => r.mandi.id === upd.mandiId);
        if (!resultObj) continue;

        resultObj.pricePerQtl = upd.price;
        resultObj.grossRevenue = Math.round(upd.price * resultObj.quantity);
        resultObj.cessAmount = Math.round(resultObj.grossRevenue * resultObj.mandi.cess);

        if (resultObj.crop.category === 'PERISHABLE') {
            const transitHours = resultObj.distanceKm / 40.0;
            const lossPct = Math.min(0.25, transitHours * resultObj.crop.spoilageRatePerHour);
            resultObj.transitLoss = Math.round(resultObj.grossRevenue * lossPct);
            resultObj.bagPackingCost = 0;
        }
        resultObj.handlingDeduction = resultObj.transitLoss + resultObj.bagPackingCost;
        resultObj.netProfit = resultObj.grossRevenue - resultObj.transportCost - resultObj.cessAmount - resultObj.handlingDeduction;
    }

    // Re-sort live results with active algorithm and reassign accurate #1..#109 ranks
    const algoEl = document.getElementById('algoSelect');
    const sortAlgo = algoEl ? algoEl.value : 'QUICK';
    lastRankedResults = (sortAlgo === 'MERGE')
        ? handcraftedMergeSort(lastRankedResults)
        : handcraftedQuickSort(lastRankedResults);

    const newBestId = lastRankedResults[0] ? lastRankedResults[0].mandi.id : null;
    const visibleLimit = showAllMandis ? lastRankedResults.length : INITIAL_MANDI_LIMIT;
    const orderChanged = lastRankedResults.slice(0, visibleLimit).some((r, idx) => r.mandi.id !== prevOrder[idx]);

    if (newBestId !== prevBestId || relevantUpdates.some(u => u.mandiId === newBestId)) {
        renderBestAndInsight(lastRankedResults);
        if (!knapUserPinnedMandi && newBestId) {
            activeKnapsackMandiId = newBestId;
        }
    }

    if (orderChanged) {
        syncActiveResultsView();
        return;
    }

    for (const upd of relevantUpdates) {
        const resultObj = lastRankedResults.find(r => r.mandi.id === upd.mandiId);
        if (!resultObj) continue;

        const row = document.querySelector(`#mandiTableBody tr[data-mandi-id="${upd.mandiId}"]`);
        if (row) {
            const pEl = row.querySelector('[data-field="price"]');
            const gEl = row.querySelector('[data-field="gross"]');
            const cEl = row.querySelector('[data-field="cess"]');
            const hEl = row.querySelector('[data-field="handling"]');
            const nEl = row.querySelector('[data-field="net"]');
            if (pEl) pEl.textContent = `₹${resultObj.pricePerQtl.toFixed(2)}`;
            if (gEl) gEl.textContent = `₹${resultObj.grossRevenue.toLocaleString('en-IN')}`;
            if (cEl && cEl.firstChild) cEl.firstChild.textContent = `-₹${resultObj.cessAmount.toLocaleString('en-IN')}`;
            if (hEl && hEl.firstChild) hEl.firstChild.textContent = `-₹${resultObj.handlingDeduction.toLocaleString('en-IN')}`;
            if (nEl) {
                nEl.textContent = `₹${resultObj.netProfit.toLocaleString('en-IN')}`;
                nEl.className = `font-bold ${resultObj.netProfit > 0 ? 'text-profit' : 'text-danger'}`;
            }
        }

        const card = document.querySelector(`#cardsViewWrapper .mandi-mobile-card[data-mandi-id="${upd.mandiId}"]`);
        if (card) {
            const realiz = resultObj.grossRevenue > 0 ? ((resultObj.netProfit / resultObj.grossRevenue) * 100).toFixed(1) : '0.0';
            const pEl = card.querySelector('[data-field="price"]');
            const gEl = card.querySelector('[data-field="gross"]');
            const cEl = card.querySelector('[data-field="cess"]');
            const hEl = card.querySelector('[data-field="handling"]');
            const rEl = card.querySelector('[data-field="realization"]');
            const nEl = card.querySelector('[data-field="net"]');
            if (pEl) pEl.textContent = `₹${resultObj.pricePerQtl.toFixed(2)}/qtl`;
            if (gEl) gEl.textContent = `₹${resultObj.grossRevenue.toLocaleString('en-IN')}`;
            if (cEl) cEl.textContent = `-₹${resultObj.cessAmount.toLocaleString('en-IN')}`;
            if (hEl) hEl.textContent = `-₹${resultObj.handlingDeduction.toLocaleString('en-IN')}`;
            if (rEl) rEl.textContent = `${realiz}%`;
            if (nEl) {
                nEl.textContent = `₹${resultObj.netProfit.toLocaleString('en-IN')}`;
                nEl.className = `val ${resultObj.netProfit > 0 ? 'text-profit' : 'text-danger'}`;
            }
        }
    }
}

function updateActiveMapPopupPrices() {
    const activePopupCard = document.querySelector('.leaflet-popup-content .popup-mandi-card');
    if (!activePopupCard) return;

    const mandiName = activePopupCard.getAttribute('data-mandi-name');
    if (!mandiName) return;

    const mandi = Object.values(MANDIS).find(m => m.name === mandiName);
    if (!mandi || !mandi.prices) return;

    for (const [cKey, price] of Object.entries(mandi.prices)) {
        const rateEl = document.getElementById(`popup-rate-${safeId(mandiName)}-${cKey}`);
        const trendEl = document.getElementById(`popup-trend-${safeId(mandiName)}-${cKey}`);
        const itemEl = document.getElementById(`popup-item-${safeId(mandiName)}-${cKey}`);

        if (rateEl) {
            const formatted = `₹${price.toLocaleString('en-IN')}`;
            if (rateEl.textContent !== formatted) {
                rateEl.textContent = formatted;
                if (itemEl) {
                    itemEl.classList.remove('just-updated');
                    void itemEl.offsetWidth; // trigger reflow
                    itemEl.classList.add('just-updated');
                }
            }
        }

        if (trendEl) {
            const trend = getMandiCropTrend(mandiName, cKey);
            const hasDelta = Boolean(trend && trend.trendClass && trend.trendClass !== 'flat');
            trendEl.className = `trend-badge ${trend.trendClass} ${hasDelta ? '' : 'hidden'}`;
            trendEl.textContent = hasDelta ? trend.trendText : '';
        }
    }
}

const NATIONAL_TICKER_ITEMS = [
    { mandiId: 'MND_LAS', cropKey: 'ONION' },     // Lasalgaon APMC (Nashik, Maharashtra) - Onion Capital
    { mandiId: 'MND_SOP', cropKey: 'ONION' },     // Sopore Fruit Mandi (Baramulla, J&K) - Apple & Perishables
    { mandiId: 'MND_KHA', cropKey: 'WHEAT' },     // Khanna APMC (Ludhiana, Punjab) - Asia's Largest Grain Terminal
    { mandiId: 'MND_IND', cropKey: 'SOYBEAN' },   // Indore APMC (Indore, Madhya Pradesh) - Soybean Capital
    { mandiId: 'MND_SOL_HP', cropKey: 'TOMATO' }, // Solan APMC (Solan, Himachal Pradesh) - Off-Season Tomato Terminal
    { mandiId: 'MND_WAR', cropKey: 'COTTON' },    // Warangal APMC (Warangal, Telangana) - Cotton Terminal
    { mandiId: 'MND_KAN', cropKey: 'POTATO' },    // Kanpur APMC (Kanpur Nagar, Uttar Pradesh) - Potato & Grain
    { mandiId: 'MND_GUN', cropKey: 'TOMATO' },    // Guntur APMC (Guntur, Andhra Pradesh) - Chilli & Spices
    { mandiId: 'MND_DEL', cropKey: 'ONION' },     // Azadpur APMC (Delhi NCR) - National Terminal
    { mandiId: 'MND_GON', cropKey: 'SOYBEAN' },   // Gondal APMC (Rajkot, Gujarat) - Groundnut & Oilseed Exchange
    { mandiId: 'MND_KARN', cropKey: 'WHEAT' },    // Karnal APMC (Karnal, Haryana) - Basmati Granary
    { mandiId: 'MND_CHE', cropKey: 'TOMATO' },    // Koyambedu APMC (Chennai, Tamil Nadu) - South Terminal
    { mandiId: 'MND_BLR', cropKey: 'POTATO' },    // Yeshwanthpur APMC (Bengaluru, Karnataka) - Perishable Hub
    { mandiId: 'MND_KOLK', cropKey: 'WHEAT' },    // Koley Market APMC (Kolkata, West Bengal) - Eastern Terminal
    { mandiId: 'MND_SHI', cropKey: 'POTATO' },    // Shimla APMC (Shimla, Himachal Pradesh) - Hill Produce Exchange
    { mandiId: 'MND_KOC', cropKey: 'SOYBEAN' }    // Aluva APMC (Kochi, Kerala) - Spices & Plantation Gateway
];

function updateLiveTickerUI(recentlyUpdated = []) {
    const track = document.getElementById('tickerTrack');
    if (!track) return;

    const recentlySet = new Set(recentlyUpdated.map(u => `${u.mandiName}_${u.cropKey}`));

    let singleItemsHtml = '';
    for (const item of NATIONAL_TICKER_ITEMS) {
        const m = MANDIS[item.mandiId];
        if (!m || !m.prices) continue;

        const cKey = item.cropKey;
        const price = m.prices[cKey];
        if (!price) continue;

        const c = CROPS[cKey];
        const cName = CROP_DISPLAY_NAMES[cKey] || cKey;
        const trend = getMandiCropTrend(m.name, cKey);
        const isJustTicked = recentlySet.has(`${m.name}_${cKey}`);

        singleItemsHtml += `
            <div class="ticker-item ${isJustTicked ? 'ticking' : ''}" data-focus-mandi="${escapeHtml(m.name)}" title="Click to focus ${escapeHtml(m.name)} on GIS Map">
                <span class="ticker-crop-ico">${c ? c.icon : '🌱'}</span>
                <span class="ticker-crop-lbl">${escapeHtml(cName)}</span>
                <span class="ticker-mandi">(${escapeHtml(m.district)}, ${escapeHtml(m.state)})</span>
                <span class="ticker-rate">₹${price.toLocaleString('en-IN')}/qtl</span>
                <span class="ticker-trend ${trend.trendClass}">${trend.trendText}</span>
            </div>
        `;
    }

    // Duplicate track so infinite marquee animation loops seamlessly with zero gap
    track.innerHTML = singleItemsHtml + singleItemsHtml;
}

function getMandiPopupContent(m) {
    const isNational = Boolean(m.isNationalHub);
    const coordStr = `${m.lat.toFixed(4)}° N, ${m.lng.toFixed(4)}° E`;
    const cessPct = (m.cess * 100).toFixed(1);

    // Compute live distance from current origin village
    const villageSelect = document.getElementById('villageSelect');
    const currentVillage = villageSelect ? villageSelect.value : (VILLAGES[0] ? VILLAGES[0].name : "Junnar");
    let distBadge = '';

    if (currentVillage && roadGraph && typeof roadGraph.computeShortestPaths === 'function') {
        const cachedPaths = dijkstraCache.has(currentVillage)
            ? dijkstraCache.get(currentVillage)
            : roadGraph.computeShortestPaths(currentVillage);

        if (cachedPaths && cachedPaths[m.name]) {
            const dKm = cachedPaths[m.name].distance.toFixed(0);
            const estHours = (cachedPaths[m.name].distance / 45).toFixed(1);
            distBadge = `
                <div class="popup-info-pill">
                    <span class="pill-icon">🛣️</span>
                    <span><strong>${dKm} km</strong> from ${escapeHtml(currentVillage)} (~${estHours} hrs via Highway)</span>
                </div>
            `;
        }
    }

    const priceItemsHtml = Object.entries(m.prices)
        .map(([cKey, price]) => {
            const c = CROPS[cKey];
            const cName = CROP_DISPLAY_NAMES[cKey] || (c ? c.name : cKey);
            const escapedCName = escapeHtml(cName);
            const trend = getMandiCropTrend(m.name, cKey);
            const hasDelta = Boolean(trend && trend.trendClass && trend.trendClass !== 'flat');
            return `
                <div class="popup-price-item" id="popup-item-${safeId(m.name)}-${cKey}">
                    <span class="crop-lbl">
                        <span class="crop-ico">${c ? c.icon : '🌱'}</span>
                        <span class="crop-title" title="${escapedCName}">${escapedCName}</span>
                    </span>
                    <div class="crop-rate-group">
                        <span class="crop-val" id="popup-rate-${safeId(m.name)}-${cKey}">₹${price.toLocaleString('en-IN')}</span>
                        <span class="crop-unit">/qtl</span>
                        <span class="trend-badge ${trend.trendClass} ${hasDelta ? '' : 'hidden'}" id="popup-trend-${safeId(m.name)}-${cKey}">${hasDelta ? escapeHtml(trend.trendText) : ''}</span>
                    </div>
                </div>
            `;
        }).join('');

    return `
        <div class="popup-mandi-card" data-mandi-name="${escapeHtml(m.name)}">
            <div class="popup-header ${isNational ? 'is-national' : ''}">
                <div class="popup-badge-row">
                    <span class="popup-tag ${isNational ? 'tag-national' : 'tag-state'}">
                        ${isNational ? '⭐ National APMC Hub' : '📍 State APMC Mandi'}
                    </span>
                    <span class="popup-state-pill">${escapeHtml(m.state)}</span>
                </div>
                <h3 class="popup-title">${escapeHtml(m.name)}</h3>
                <p class="popup-location">
                    <span>📌 ${escapeHtml(m.district)}, ${escapeHtml(m.state)}</span>
                    <span class="geo-coords">(${coordStr})</span>
                </p>
                <p class="popup-tagline">"${escapeHtml(m.tagline)}"</p>
            </div>

            <div class="popup-metrics-grid">
                <div class="popup-metric">
                    <span class="metric-label">APMC Market Cess</span>
                    <span class="metric-value">${cessPct}%</span>
                </div>
                <div class="popup-metric">
                    <span class="metric-label">Market Tier</span>
                    <span class="metric-value">${isNational ? 'Tier-1 Terminal' : 'Regional APMC'}</span>
                </div>
            </div>

            ${distBadge}

            <div class="popup-prices-wrap">
                <div class="popup-section-header">
                    <span class="popup-section-label">${t('popupAuctionRates')}</span>
                    <span class="popup-live-pill"><span class="live-dot ${BENCHMARK_META.mode === 'live-agmarknet' ? 'live-dot-green' : 'benchmark-dot'}"></span> ${escapeHtml(BENCHMARK_META.label)}</span>
                </div>
                <div class="popup-price-list">
                    ${priceItemsHtml}
                </div>
            </div>

            <div class="popup-actions">
                <button type="button" class="popup-action-btn primary" data-popup-action="select-mandi" data-mandi-name="${escapeHtml(m.name)}">
                    🎯 Select as Target Mandi &amp; Trace Route
                </button>
            </div>
        </div>
    `;
}

function getVillagePopupContent(v) {
    const coordStr = `${v.lat.toFixed(4)}° N, ${v.lng.toFixed(4)}° E`;
    const profile = v.specialty || `${v.district} District Agri Cluster · Fresh Produce Origin`;

    // Calculate nearest APMC Wholesale market from road graph
    let nearestMandiInfo = '';
    if (roadGraph && typeof roadGraph.computeShortestPaths === 'function') {
        const paths = roadGraph.computeShortestPaths(v.name);
        let nearest = null;
        let minDist = Infinity;
        for (const [mName, pObj] of Object.entries(paths)) {
            if (mName !== v.name && MANDIS[mName] && pObj.distance < minDist) {
                minDist = pObj.distance;
                nearest = mName;
            } else if (mName !== v.name && pObj.distance < minDist && !VILLAGES.some(vg => vg.name === mName)) {
                minDist = pObj.distance;
                nearest = mName;
            }
        }
        if (nearest && minDist < 9999) {
            nearestMandiInfo = `
                <div class="popup-info-pill village-feeder">
                    <span class="pill-icon">🚚</span>
                    <span>Primary Feeder Mandi: <strong>${escapeHtml(nearest)}</strong> (${minDist.toFixed(0)} km)</span>
                </div>
            `;
        }
    }

    return `
        <div class="popup-mandi-card village-card">
            <div class="popup-header is-village">
                <div class="popup-badge-row">
                    <span class="popup-tag tag-village">🏡 Farmer Origin Village</span>
                    <span class="popup-state-pill">${escapeHtml(v.state)}</span>
                </div>
                <h3 class="popup-title">${escapeHtml(v.name)}</h3>
                <p class="popup-location">
                    <span>🌾 ${escapeHtml(v.district)} District, ${escapeHtml(v.state)}</span>
                    <span class="geo-coords">(${coordStr})</span>
                </p>
            </div>

            <div class="popup-village-desc">
                <div class="popup-section-label">Agricultural Area Profile</div>
                <p class="village-profile-text">${escapeHtml(profile)}</p>
            </div>

            ${nearestMandiInfo}

            <div class="popup-actions">
                <button type="button" class="popup-action-btn success" data-popup-action="select-village" data-village-name="${escapeHtml(v.name)}">
                    📍 Set as My Source Village
                </button>
            </div>
        </div>
    `;
}

function renderMapMarkers() {
    if (!markersLayerGroup) return;
    markersLayerGroup.clearLayers();
    mapMarkerElements.clear();

    // 1. APMC Wholesale Mandis - Minimalist solid dot pins (Zero glow)
    for (const [mId, m] of Object.entries(MANDIS)) {
        const isNational = Boolean(m.isNationalHub);
        const markerLabel = `${m.name}, ${m.district}, ${m.state} APMC Mandi`;
        const iconHtml = `
            <div class="kisan-custom-marker mandi-marker ${isNational ? 'national-hub' : ''}" id="marker-${safeId(m.name)}">
                <div class="marker-pin-dot">
                    <span class="marker-inner-core"></span>
                </div>
            </div>
        `;

        const customIcon = L.divIcon({
            html: iconHtml,
            className: 'minimal-marker-wrapper',
            iconSize: [24, 24],
            iconAnchor: [12, 12],
            popupAnchor: [0, -14]
        });

        const marker = L.marker([m.lat, m.lng], {
            icon: customIcon,
            title: markerLabel,
            alt: markerLabel
        });

        // Sleek minimalist hover tooltip
        marker.bindTooltip(`${isNational ? '⭐ ' : '🏛️ '}${escapeHtml(m.name)} (${escapeHtml(m.district)}, ${escapeHtml(m.state)})`, {
            direction: 'top',
            offset: [0, -10],
            className: 'minimal-map-tooltip'
        });

        // Dynamic popup generator function on click
        marker.bindPopup(() => getMandiPopupContent(m), {
            maxWidth: 380,
            minWidth: 260,
            className: 'kisan-gis-popup'
        });
        markersLayerGroup.addLayer(marker);
        const mEl = marker.getElement();
        if (mEl) {
            mEl.setAttribute('aria-label', markerLabel);
            mEl.setAttribute('title', markerLabel);
        }
        mapMarkerElements.set(m.name, marker);
    }

    // 2. Rural Farmer Villages - Minimalist sapphire micro-dot pins inside 24x24 accessible hit target
    for (const v of VILLAGES) {
        const villageLabel = `${v.name}, ${v.district}, ${v.state} Origin Village`;
        const iconHtml = `
            <div class="kisan-custom-marker village-marker" id="marker-${safeId(v.name)}">
                <div class="marker-pin-dot">
                    <span class="marker-inner-core"></span>
                </div>
            </div>
        `;

        const customIcon = L.divIcon({
            html: iconHtml,
            className: 'minimal-marker-wrapper',
            iconSize: [24, 24],
            iconAnchor: [12, 12],
            popupAnchor: [0, -14]
        });

        const marker = L.marker([v.lat, v.lng], {
            icon: customIcon,
            title: villageLabel,
            alt: villageLabel
        });

        // Sleek hover tooltip showing village and district/state
        marker.bindTooltip(`🏡 ${escapeHtml(v.name)} (${escapeHtml(v.district)}, ${escapeHtml(v.state)})`, {
            direction: 'top',
            offset: [0, -8],
            className: 'minimal-map-tooltip'
        });

        // Dynamic popup generator function on click
        marker.bindPopup(() => getVillagePopupContent(v), {
            maxWidth: 360,
            minWidth: 260,
            className: 'kisan-gis-popup'
        });
        markersLayerGroup.addLayer(marker);
        const vEl = marker.getElement();
        if (vEl) {
            vEl.setAttribute('aria-label', villageLabel);
            vEl.setAttribute('title', villageLabel);
        }
        mapMarkerElements.set(v.name, marker);
    }

    // 3. User Farm Location Pin (if active)
    if (currentUserLocation && currentUserLocation.lat && currentUserLocation.lng) {
        updateUserLocationMarkerOnMap(currentUserLocation.lat, currentUserLocation.lng, currentUserLocation.displayName);
    }
}

function selectOriginVillage(villageName) {
    const v = VILLAGES.find(item => item.name === villageName);
    if (v) {
        setUserLocation(v.lat, v.lng, `${v.name} (${v.district}, ${v.state})`, 'village', { exactNodeName: v.name });
    } else {
        const villageSelect = document.getElementById('villageSelect');
        if (villageSelect) {
            villageSelect.value = villageName;
        }
        const coords = getNodeCoords(villageName);
        if (coords) {
            currentUserLocation = {
                nodeName: villageName,
                displayName: villageName,
                lat: coords.lat,
                lng: coords.lng,
                source: 'village'
            };
        }
        const manualInput = document.getElementById('manualLocationInput');
        if (manualInput) manualInput.value = villageName;
        const originDisp = document.getElementById('mapOriginDisplay');
        if (originDisp) {
            originDisp.innerHTML = `Origin: <strong>${escapeHtml(villageName)}</strong>`;
        }
        calculateNetProfits({ isUserAction: true });
    }
    showToast(`Origin set to ${villageName}.`, 'info');
    if (leafletMap) leafletMap.closePopup();
}

function selectDestinationMandi(mandiName) {
    const matching = lastRankedResults.find(r => r.mandi.name === mandiName);
    if (matching) {
        highlightPathOnMap(matching.routePath, { shouldFitBounds: true });
    } else {
        calculateNetProfits({ isInitial: true });
        const found = lastRankedResults.find(r => r.mandi.name === mandiName);
        if (found) {
            highlightPathOnMap(found.routePath, { shouldFitBounds: true });
        } else {
            const villageSelect = document.getElementById('villageSelect');
            const originVillage = villageSelect ? villageSelect.value : (VILLAGES[0] ? VILLAGES[0].name : "Junnar");
            const paths = roadGraph.computeShortestPaths(originVillage);
            if (paths && paths[mandiName]) {
                highlightPathOnMap(paths[mandiName].path, { shouldFitBounds: true });
            }
        }
    }
    const destDisp = document.getElementById('mapDestDisplay');
    if (destDisp) {
        destDisp.innerHTML = `Target Mandi: <strong>${escapeHtml(mandiName)}</strong>`;
    }
    if (leafletMap) leafletMap.closePopup();
}

function initMapMandiSearch() {
    const input = document.getElementById('mapMandiSearchInput');
    const clearBtn = document.getElementById('btnClearMapSearch');
    if (!input) return;

    function applyFilter(query, shouldFly = false) {
        const q = (query || '').trim().toLowerCase();

        if (!q) {
            if (clearBtn) clearBtn.classList.add('hidden');
            for (const m of Object.values(MANDIS)) {
                const el = document.getElementById('marker-' + safeId(m.name));
                if (el) el.classList.remove('search-dimmed', 'search-highlighted');
            }
            for (const v of VILLAGES) {
                const el = document.getElementById('marker-' + safeId(v.name));
                if (el) el.classList.remove('search-dimmed', 'search-highlighted');
            }
            return;
        }

        if (clearBtn) clearBtn.classList.remove('hidden');

        let matchedMandis = [];
        for (const m of Object.values(MANDIS)) {
            const matches = m.name.toLowerCase().includes(q) ||
                (m.district && m.district.toLowerCase().includes(q)) ||
                (m.state && m.state.toLowerCase().includes(q)) ||
                (m.tagline && m.tagline.toLowerCase().includes(q));

            const el = document.getElementById('marker-' + safeId(m.name));
            if (matches) {
                matchedMandis.push(m);
                if (el) {
                    el.classList.add('search-highlighted');
                    el.classList.remove('search-dimmed');
                }
            } else {
                if (el) {
                    el.classList.remove('search-highlighted');
                    el.classList.add('search-dimmed');
                }
            }
        }

        for (const v of VILLAGES) {
            const matches = v.name.toLowerCase().includes(q) ||
                (v.district && v.district.toLowerCase().includes(q)) ||
                (v.state && v.state.toLowerCase().includes(q));

            const el = document.getElementById('marker-' + safeId(v.name));
            if (matches) {
                if (el) {
                    el.classList.add('search-highlighted');
                    el.classList.remove('search-dimmed');
                }
            } else {
                if (el) {
                    el.classList.remove('search-highlighted');
                    el.classList.add('search-dimmed');
                }
            }
        }

        if (shouldFly && matchedMandis.length > 0 && leafletMap) {
            const target = matchedMandis[0];
            leafletMap.flyTo([target.lat, target.lng], 9, { duration: 1.2 });
            const marker = mapMarkerElements.get(target.name);
            if (marker) {
                setTimeout(() => marker.openPopup(), 1200);
            }
        } else if (matchedMandis.length === 1 && leafletMap) {
            const target = matchedMandis[0];
            const marker = mapMarkerElements.get(target.name);
            if (marker && !marker.isPopupOpen()) {
                leafletMap.flyTo([target.lat, target.lng], 8, { duration: 0.8 });
            }
        }
    }

    input.addEventListener('input', (e) => {
        applyFilter(e.target.value, false);
    });

    input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            applyFilter(input.value, true);
        } else if (e.key === 'Escape') {
            input.value = '';
            applyFilter('', false);
            input.blur();
        }
    });

    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            input.value = '';
            applyFilter('', false);
            input.focus();
        });
    }
}

function getNodeCoords(name) {
    if (currentUserLocation && (name === currentUserLocation.nodeName || name === "Your Farm Location" || (typeof name === 'string' && name.startsWith("Your Farm Location")) || name === currentUserLocation.displayName)) {
        return { lat: currentUserLocation.lat, lng: currentUserLocation.lng };
    }
    for (const m of Object.values(MANDIS)) {
        if (m.name === name) return { lat: m.lat, lng: m.lng };
    }
    for (const v of VILLAGES) {
        if (v.name === name) return { lat: v.lat, lng: v.lng };
    }
    return MAJOR_INDIAN_JUNCTIONS[name] || null;
}

function safeId(str) {
    return str.replace(/[^a-zA-Z0-9]/g, '_');
}

function highlightPathOnMap(pathNodes, { shouldFitBounds = false } = {}) {
    if (!leafletMap || !pathNodes || pathNodes.length < 2) return;

    if (activeRoutePolyline) {
        leafletMap.removeLayer(activeRoutePolyline);
        activeRoutePolyline = null;
    }
    if (activeRouteGlowPolyline) {
        leafletMap.removeLayer(activeRouteGlowPolyline);
        activeRouteGlowPolyline = null;
    }

    document.querySelectorAll('.kisan-custom-marker.is-origin').forEach(el => el.classList.remove('is-origin'));
    document.querySelectorAll('.kisan-custom-marker.is-target').forEach(el => el.classList.remove('is-target'));

    const originName = pathNodes[0];
    const destName = pathNodes[pathNodes.length - 1];

    const originEl = document.getElementById(`marker-${safeId(originName)}`);
    if (originEl) originEl.classList.add('is-origin');

    const destEl = document.getElementById(`marker-${safeId(destName)}`);
    if (destEl) destEl.classList.add('is-target');

    const latLngs = [];
    for (const nodeName of pathNodes) {
        const coords = getNodeCoords(nodeName);
        if (coords) {
            latLngs.push([coords.lat, coords.lng]);
        }
    }

    if (latLngs.length < 2) return;

    // Crisp, minimalist shortest route line (zero glow)
    activeRoutePolyline = L.polyline(latLngs, {
        color: '#059669',
        weight: 3.5,
        opacity: 0.95,
        lineCap: 'round',
        lineJoin: 'round'
    }).addTo(leafletMap);

    let totalDistKm = 0;
    const paths = roadGraph.computeShortestPaths(originName);
    if (paths && paths[destName]) {
        totalDistKm = paths[destName].distance;
    }

    const originDisp = document.getElementById('mapOriginDisplay');
    const destDisp = document.getElementById('mapDestDisplay');
    const metaDisp = document.getElementById('mapRouteMetaDisplay');

    const originDispName = getOriginDisplayName(originName);
    const escapedPathTail = pathNodes.slice(1).map(escapeHtml).join(' → ');
    if (originDisp) originDisp.innerHTML = `Origin: <strong>${escapeHtml(originDispName)}</strong>`;
    if (destDisp) destDisp.innerHTML = `Target Mandi: <strong>${escapeHtml(destName)}</strong>`;
    if (metaDisp) metaDisp.innerHTML = `<span>Shortest Route: <strong>${totalDistKm.toFixed(1)} km</strong> (📍 Your Location → ${escapedPathTail})</span>`;

    // ONLY zoom/fit bounds if explicitly requested by farmer user action (e.g. clicking 'Fit Route' or selecting a specific mandi)
    // NEVER zoom automatically during background updates, pan/zoom exploration, or silent live ticks!
    if (shouldFitBounds && activeRoutePolyline) {
        leafletMap.fitBounds(activeRoutePolyline.getBounds(), {
            padding: [60, 60],
            maxZoom: 11
        });
    }
}

// ==========================================
// 9. KNAPSACK TRUCK LOAD CONTROLLER
// ==========================================

const BASE_SAMPLE_LOTS = [
    { id: "LOT-01", crop: "Grade-A Red Onion", cropKey: "ONION", weight: 20 },
    { id: "LOT-02", crop: "Yellow Oilseed Soybean", cropKey: "SOYBEAN", weight: 30 },
    { id: "LOT-03", crop: "Hybrid Table Tomato", cropKey: "TOMATO", weight: 15 },
    { id: "LOT-04", crop: "Sharbati Golden Wheat", cropKey: "WHEAT", weight: 40 },
    { id: "LOT-05", crop: "Long Staple Cotton", cropKey: "COTTON", weight: 25 },
    { id: "LOT-06", crop: "Jyoti Cold-Store Potato", cropKey: "POTATO", weight: 18 }
];

let SAMPLE_LOTS = [];
let activeKnapsackMandiId = "MND_DEL";
let knapUserPinnedMandi = false;

function getKnapsackOriginDistance(mandiName) {
    const villageSelect = document.getElementById('villageSelect');
    const village = (villageSelect && villageSelect.value) ? villageSelect.value : 'Junnar';
    let paths;
    if (dijkstraCache && dijkstraCache.has(village)) {
        paths = dijkstraCache.get(village);
    } else if (roadGraph) {
        paths = roadGraph.computeShortestPaths(village);
        if (dijkstraCache) dijkstraCache.set(village, paths);
    }
    if (paths && paths[mandiName]) {
        return paths[mandiName].distance;
    }
    return 0;
}

function syncKnapsackWithActiveState() {
    const mandi = MANDIS[activeKnapsackMandiId] || MANDIS.MND_DEL || Object.values(MANDIS)[0];
    if (!mandi) return;

    const knapTargetName = document.getElementById('knapTargetMandiName');
    const knapTargetDist = document.getElementById('knapTargetMandiDist');
    const knapSelect = document.getElementById('knapMandiSelect');

    if (knapTargetName) knapTargetName.textContent = mandi.name;
    if (knapSelect && knapSelect.value !== mandi.id) knapSelect.value = mandi.id;

    const distanceKm = getKnapsackOriginDistance(mandi.name);
    if (knapTargetDist) {
        knapTargetDist.textContent = distanceKm > 0
            ? `${Math.round(distanceKm).toLocaleString('en-IN')} km`
            : 'N/A';
    }

    refreshKnapsackLotsForMandi(mandi, distanceKm);
    runKnapsackOptimization({ silentWarning: true });
}

function connectBestToKnapsack(mandiId) {
    const mandi = MANDIS[mandiId] || Object.values(MANDIS).find(m => m.name === mandiId || m.id === mandiId);
    if (!mandi) return;

    knapUserPinnedMandi = true;
    activeKnapsackMandiId = mandi.id;
    syncKnapsackWithActiveState();

    const knapSection = document.getElementById('knapsackSection');
    if (knapSection) {
        knapSection.scrollIntoView({ behavior: 'smooth' });
        const card = document.getElementById('knapsackCard');
        if (card) {
            card.classList.remove('card-connect-flash');
            void card.offsetWidth;
            card.classList.add('card-connect-flash');
        }
    }
}

function onKnapsackMandiChange(mandiId) {
    const mandi = MANDIS[mandiId];
    if (!mandi) return;
    connectBestToKnapsack(mandiId);
}

function refreshKnapsackLotsForMandi(mandi, knownDistanceKm = null) {
    const distanceKm = knownDistanceKm !== null ? knownDistanceKm : getKnapsackOriginDistance(mandi.name);
    const vehicleSelect = document.getElementById('vehicleSelect');
    const vehicle = (vehicleSelect && VEHICLES[vehicleSelect.value]) ? VEHICLES[vehicleSelect.value] : VEHICLES.TRACTOR;

    const truckCapEl = document.getElementById('truckCapacityInput');
    const truckCap = Math.max(vehicle.capacity, Number.parseFloat(truckCapEl?.value || vehicle.capacity) || vehicle.capacity);
    SAMPLE_LOTS = BASE_SAMPLE_LOTS.map(lot => {
        const crop = CROPS[lot.cropKey];
        const econ = computeFreightAndFees(distanceKm, lot.weight, vehicle, crop, mandi, {
            proRateByWeight: true,
            totalCapacity: truckCap
        });
        return {
            id: lot.id,
            crop: lot.crop,
            cropKey: lot.cropKey,
            weight: lot.weight,
            gross: econ.grossRevenue,
            freight: econ.transportCost,
            cess: econ.cessAmount,
            handling: econ.handlingDeduction,
            profit: econ.netProfit,
            target: mandi.name,
            distanceKm
        };
    });
}

function connectBestToMap(mandiName) {
    ensureMapInitialized();
    const mapSection = document.getElementById('graphVisualizerSection');
    if (mapSection) {
        mapSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    if (lastRankedResults && lastRankedResults.length > 0) {
        const item = lastRankedResults.find(r => r.mandi.name === mandiName);
        if (item) {
            highlightPathOnMap(item.routePath, { shouldFitBounds: true });
        }
    }

    setTimeout(() => {
        if (leafletMap) leafletMap.invalidateSize();
        focusMandiOnMap(mandiName);
    }, 450);
}

function focusMandiOnMap(mandiName) {
    ensureMapInitialized();
    const mapSection = document.getElementById('graphVisualizerSection');
    if (mapSection) {
        mapSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    setTimeout(() => {
        if (leafletMap) leafletMap.invalidateSize();
        const needle = String(mandiName || '').toLowerCase();
        const marker = mapMarkerElements.get(mandiName)
            || Array.from(mapMarkerElements.entries()).find(([k]) => k.toLowerCase().includes(needle))?.[1];
        if (!marker || !leafletMap) return;

        if (markersLayerGroup && typeof markersLayerGroup.zoomToShowLayer === 'function') {
            markersLayerGroup.zoomToShowLayer(marker, () => {
                setTimeout(() => marker.openPopup(), 120);
            });
            return;
        }

        const currentDist = leafletMap.getCenter().distanceTo(marker.getLatLng());
        if (currentDist < 500 && leafletMap.getZoom() >= 8) {
            marker.openPopup();
        } else {
            let opened = false;
            const openOnce = () => {
                if (opened) return;
                opened = true;
                marker.openPopup();
            };
            leafletMap.once('moveend', openOnce);
            leafletMap.flyTo(marker.getLatLng(), 8, { duration: 0.8 });
            setTimeout(openOnce, 950);
        }
    }, 350);
}

function dispatchTruckToMap() {
    ensureMapInitialized();
    const targetNameEl = document.getElementById('knapTargetMandiName');
    const targetName = targetNameEl ? targetNameEl.textContent : null;
    if (targetName) {
        connectBestToMap(targetName);
    } else {
        const mapSection = document.getElementById('graphVisualizerSection');
        if (mapSection) {
            mapSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }
}

function initKnapsackMandiSelect() {
    const select = document.getElementById('knapMandiSelect');
    if (!select) return;

    select.innerHTML = '';
    const nationalHubs = Object.values(MANDIS).filter(m => m.isNationalHub);
    const otherMandis = Object.values(MANDIS).filter(m => !m.isNationalHub);

    const grp1 = document.createElement('optgroup');
    grp1.label = '⭐ National APMC Hubs';
    nationalHubs.forEach(m => {
        const opt = document.createElement('option');
        opt.value = m.id;
        opt.textContent = `${m.name} (${m.state})`;
        grp1.appendChild(opt);
    });
    select.appendChild(grp1);

    const grp2 = document.createElement('optgroup');
    grp2.label = '📍 Regional State APMCs';
    otherMandis.forEach(m => {
        const opt = document.createElement('option');
        opt.value = m.id;
        opt.textContent = `${m.name} (${m.state})`;
        grp2.appendChild(opt);
    });
    select.appendChild(grp2);

    select.value = activeKnapsackMandiId || 'MND_DEL';
}

function runKnapsackOptimization(options = {}) {
    const silentWarning = Boolean(options && options.silentWarning);
    const inputEl = document.getElementById('truckCapacityInput');
    const errorEl = document.getElementById('knapsackErrorAlert');
    const raw = inputEl ? inputEl.value.trim() : '';
    const parsed = Number(raw);
    const isHalfStep = Number.isFinite(parsed) && Math.abs(parsed * 2 - Math.round(parsed * 2)) < 1e-6;

    if (!raw || !isHalfStep || parsed < 10 || parsed > 250) {
        const msg = t('knapCapErrorInvalid');
        if (errorEl) {
            errorEl.textContent = msg;
            errorEl.classList.remove('hidden');
        }
        if (inputEl) inputEl.setAttribute('aria-invalid', 'true');
        if (!silentWarning) {
            showToast(msg, 'warning');
        }
        return;
    }

    if (errorEl) errorEl.classList.add('hidden');
    if (inputEl) inputEl.removeAttribute('aria-invalid');

    if (!SAMPLE_LOTS.length) {
        const defaultMandi = MANDIS[activeKnapsackMandiId] || MANDIS.MND_DEL;
        if (defaultMandi) refreshKnapsackLotsForMandi(defaultMandi);
    }

    const res = solve01Knapsack(SAMPLE_LOTS, parsed);
    if (!res) return;

    document.getElementById('knapCapacityDisplay').textContent = `${res.capacity} qtl`;
    document.getElementById('knapLoadedDisplay').textContent = `${res.totalWeight} qtl`;
    document.getElementById('knapRemainingDisplay').textContent = `${res.remainingCapacity} qtl`;
    document.getElementById('knapProfitDisplay').textContent = `₹${res.maxProfit.toLocaleString('en-IN')}`;

    const countBadge = document.getElementById('knapLotsCountBadge');
    if (countBadge) {
        const lotNoun = res.selectedLots.length === 1 ? t('lotSing') : t('lotPlur');
        countBadge.textContent = `${res.selectedLots.length} ${lotNoun} ${t('loadedSuffix')} (${res.totalWeight} qtl)`;
    }

    // Progress bar
    const pct = Math.min(100, (res.totalWeight / res.capacity) * 100);
    const pBar = document.getElementById('knapProgressBar');
    if (pBar) {
        pBar.style.width = `${pct}%`;
        pBar.textContent = `${pct.toFixed(0)}% (${res.totalWeight}/${res.capacity} qtl)`;
    }

    // Render lots
    const lotsContainer = document.getElementById('knapsackLotsList');
    lotsContainer.innerHTML = '';

    if (res.selectedLots.length === 0) {
        const targetMandi = MANDIS[activeKnapsackMandiId];
        const dist = targetMandi ? getKnapsackOriginDistance(targetMandi.name) : 0;
        const emptyNote = document.createElement('div');
        emptyNote.className = 'selected-lot-card';
        emptyNote.innerHTML = `
            <div class="lot-body">
                <strong>No Profitable Lots for This Long-Haul Route</strong>
                <div class="text-xs text-muted">At ${Math.round(dist).toLocaleString('en-IN')} km with current freight &amp; cess deductions, none of the sample lots yield a positive net margin at ${targetMandi ? escapeHtml(targetMandi.name) : 'this destination'}. Select a closer APMC mandi or switch to Heavy Multi-Axle Truck above.</div>
            </div>
        `;
        lotsContainer.appendChild(emptyNote);
        return;
    }

    res.selectedLots.forEach(lot => {
        const card = document.createElement('div');
        card.className = 'selected-lot-card';
        card.innerHTML = `
            <div class="lot-check">✓ LOADED</div>
            <div class="lot-body">
                <strong>${escapeHtml(lot.crop)}</strong> (${escapeHtml(lot.id)})
                <div class="text-xs text-muted">Weight: ${lot.weight} qtl • Est. Net Profit: ₹${lot.profit.toLocaleString('en-IN')}</div>
                <div class="text-xs text-muted">Gross ₹${lot.gross.toLocaleString('en-IN')} − Freight ₹${lot.freight.toLocaleString('en-IN')} − Cess ₹${lot.cess.toLocaleString('en-IN')}${lot.handling > 0 ? ` − Loss/Pack ₹${lot.handling.toLocaleString('en-IN')}` : ''}</div>
                <div class="text-xs">Destination: <strong>${escapeHtml(lot.target)}</strong></div>
            </div>
        `;
        lotsContainer.appendChild(card);
    });
}

// ==========================================
// 10. BST PRICE SEARCH CONTROLLER
// ==========================================

let bstShowAllResults = false;
const BST_INITIAL_LIMIT = 12;

function renderBSTNodes(container, matchedNodes) {
    container.innerHTML = '';
    const limit = bstShowAllResults ? matchedNodes.length : Math.min(BST_INITIAL_LIMIT, matchedNodes.length);
    const visible = matchedNodes.slice(0, limit);

    const frag = document.createDocumentFragment();
    visible.forEach(node => {
        const card = document.createElement('div');
        card.className = 'bst-node-card';
        card.setAttribute('role', 'button');
        card.setAttribute('tabindex', '0');
        card.setAttribute('title', `Locate ${node.mandiName} on India road map`);
        card.innerHTML = `
            <div class="bst-price">₹${node.price.toFixed(2)} / qtl</div>
            <div class="bst-mandi"><strong>${escapeHtml(node.mandiName)}</strong></div>
            <div class="text-xs text-muted">${escapeHtml(node.district)}</div>
        `;
        const openOnMap = () => focusMandiOnMap(node.mandiName);
        card.addEventListener('click', openOnMap);
        card.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                openOnMap();
            }
        });
        frag.appendChild(card);
    });

    if (matchedNodes.length > BST_INITIAL_LIMIT) {
        const wrap = document.createElement('div');
        wrap.className = 'bst-show-all-wrap';
        const toggleBtn = document.createElement('button');
        toggleBtn.type = 'button';
        toggleBtn.className = 'btn btn-outline btn-sm';
        toggleBtn.textContent = bstShowAllResults
            ? `${t('showLessBtn')} (${matchedNodes.length})`
            : `${t('showAllBtn')} (${matchedNodes.length})`;
        toggleBtn.addEventListener('click', () => {
            bstShowAllResults = !bstShowAllResults;
            renderBSTNodes(container, matchedNodes);
        });
        wrap.appendChild(toggleBtn);
        frag.appendChild(wrap);
    }
    container.appendChild(frag);
}

function runBSTPriceSearch(resetPagination = true) {
    if (resetPagination) bstShowAllResults = false;
    const cropId = document.getElementById('bstCropSelect').value;
    const rawMin = document.getElementById('bstMinPrice').value.trim();
    const rawMax = document.getElementById('bstMaxPrice').value.trim();
    const minPrice = rawMin === '' ? 0 : Number(rawMin);
    const maxPrice = rawMax === '' ? 10000 : Number(rawMax);

    const crop = CROPS[cropId];
    const container = document.getElementById('bstResultsList');
    if (!container) return;
    container.innerHTML = '';

    if (!Number.isFinite(minPrice) || !Number.isFinite(maxPrice) || minPrice < 0 || maxPrice < 0) {
        container.innerHTML = `<div class="p-3 text-muted">Please enter valid non-negative price bounds (≥ ₹0).</div>`;
        return;
    }

    if (minPrice > maxPrice) {
        container.innerHTML = `<div class="p-3 text-muted">Minimum price (₹${minPrice.toLocaleString('en-IN')}) cannot exceed maximum price (₹${maxPrice.toLocaleString('en-IN')}).</div>`;
        return;
    }

    const bst = new PriceBST();
    for (const mandi of Object.values(MANDIS)) {
        const price = mandi.prices[cropId];
        if (price) {
            bst.insert(mandi.name, `${mandi.district}, ${mandi.state}`, crop.name, price);
        }
    }

    const matchedNodes = bst.findRange(minPrice, maxPrice);

    if (matchedNodes.length === 0) {
        container.innerHTML = `<div class="p-3 text-muted">No mandis found within price range ₹${minPrice.toLocaleString('en-IN')} - ₹${maxPrice.toLocaleString('en-IN')} for ${escapeHtml(crop.name)}.</div>`;
        return;
    }

    renderBSTNodes(container, matchedNodes);
}

// ==========================================
// 11. EXPORT TO CSV & PRINT
// ==========================================

function csvSafeCell(val) {
    let s = String(val ?? '');
    if (/^[=+\-@\t\r]/.test(s)) {
        s = "'" + s;
    }
    return `"${s.replace(/"/g, '""')}"`;
}

function exportCSV() {
    if (!lastRankedResults || lastRankedResults.length === 0) {
        showToast("Calculate mandi profits before exporting.", "error");
        return;
    }

    let csv = "Rank,Mandi Name,District,Crop,Quantity (qtl),Trips,Distance (km),Price (INR/qtl),Gross Revenue (INR),Transport Cost (INR),APMC Cess (INR),Spoilage/Bagging Loss (INR),Net Profit (INR),Route\n";

    lastRankedResults.forEach(r => {
        const row = [
            r.rank,
            csvSafeCell(r.mandi.name),
            csvSafeCell(r.mandi.district),
            csvSafeCell(r.crop.name),
            r.quantity,
            r.trips || 1,
            r.distanceKm.toFixed(1),
            r.pricePerQtl.toFixed(2),
            r.grossRevenue.toFixed(2),
            r.transportCost.toFixed(2),
            r.cessAmount.toFixed(2),
            (r.handlingDeduction || 0).toFixed(2),
            r.netProfit.toFixed(2),
            csvSafeCell(r.routePath.join(' -> '))
        ];
        csv += row.join(',') + '\n';
    });

    const cropSlug = String(lastRankedResults[0]?.crop?.id || 'crop').toLowerCase();
    const originSlug = String(getOriginDisplayName(lastOriginVillage) || 'india')
        .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 32) || 'origin';
    const dateIso = new Date().toISOString().slice(0, 10);

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `sahi-mandi_${cropSlug}_${originSlug}_${dateIso}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// ==========================================
// 12. GUIDED APP TOUR CONTROLLER
// ==========================================

const TOUR_STEPS = [
    { target: 'heroCard', fallback: 'heroSection', titleKey: 'tourWelcomeTitle', bodyKey: 'tourWelcomeBody' },
    { target: 'calcCard', fallback: 'cropCalculatorSection', titleKey: 'tourCalcTitle', bodyKey: 'tourCalcBody' },
    { target: 'bestMandiHero', fallback: 'exportSection', titleKey: 'tourRankTitle', bodyKey: 'tourRankBody' },
    { target: 'knapsackCard', fallback: 'knapsackSection', titleKey: 'tourKnapsackTitle', bodyKey: 'tourKnapsackBody' },
    { target: 'bstCard', fallback: 'bstSection', titleKey: 'tourBSTTitle', bodyKey: 'tourBSTBody' },
    { target: 'mapCard', fallback: 'graphVisualizerSection', titleKey: 'tourMapTitle', bodyKey: 'tourMapBody' },
    { target: 'exportSection', fallback: 'bestMandiHero', titleKey: 'tourExportTitle', bodyKey: 'tourExportBody' }
];

let currentTourIndex = 0;

function startTour() {
    currentTourIndex = 0;
    const overlay = document.getElementById('tourOverlay');
    overlay.classList.remove('hidden');
    renderTourStep();
}

let tourRafId = null;

function updateSpotlightPosition(targetEl, spotlight, tooltip) {
    if (!targetEl || !spotlight || !tooltip) return;

    const rect = targetEl.getBoundingClientRect();
    const pad = 6;

    // Exact framing around the target element with clean 6px padding
    const spotLeft = rect.left - pad;
    const spotTop = rect.top - pad;
    const spotWidth = rect.width + pad * 2;
    const spotHeight = rect.height + pad * 2;

    spotlight.style.top = `${Math.round(spotTop)}px`;
    spotlight.style.left = `${Math.round(spotLeft)}px`;
    spotlight.style.width = `${Math.round(spotWidth)}px`;
    spotlight.style.height = `${Math.round(spotHeight)}px`;

    // Tooltip positioning & geometry
    const tooltipW = Math.min(340, window.innerWidth - 32);
    tooltip.style.width = `${tooltipW}px`;
    const tooltipH = tooltip.offsetHeight || 195;

    let tooltipTop;
    // Prefer placing tooltip below the spotlight if there is space
    if (spotTop + spotHeight + tooltipH + 16 <= window.innerHeight) {
        tooltipTop = spotTop + spotHeight + 12;
    }
    // Else place tooltip above the spotlight
    else if (spotTop - tooltipH - 16 >= 0) {
        tooltipTop = spotTop - tooltipH - 12;
    }
    // Else for tall cards (like mapCard), dock neatly near bottom center inside viewport
    else {
        tooltipTop = Math.max(16, window.innerHeight - tooltipH - 24);
    }

    // Center tooltip horizontally relative to spotlight, clamped within viewport
    let tooltipLeft = spotLeft + (spotWidth - tooltipW) / 2;
    tooltipLeft = Math.max(16, Math.min(window.innerWidth - tooltipW - 16, tooltipLeft));

    tooltip.style.top = `${Math.round(tooltipTop)}px`;
    tooltip.style.left = `${Math.round(tooltipLeft)}px`;
}

function smoothScrollToTarget(targetEl) {
    if (!targetEl) return;
    const rect = targetEl.getBoundingClientRect();
    const viewportH = window.innerHeight;

    let targetY;
    // If element fits with breathing room in viewport, center it vertically
    if (rect.height < viewportH - 60) {
        targetY = window.scrollY + rect.top - (viewportH - rect.height) / 2;
    } else {
        // If element is tall (like mapCard), align comfortably near the top with 20px padding
        targetY = window.scrollY + rect.top - 20;
    }

    targetY = Math.max(0, targetY);
    window.scrollTo({
        top: Math.round(targetY),
        behavior: 'smooth'
    });
}

function trackSpotlightContinuously(targetEl, spotlight, tooltip, durationMs = 650) {
    if (tourRafId) cancelAnimationFrame(tourRafId);

    const startTime = performance.now();

    function tick(now) {
        const elapsed = now - startTime;
        updateSpotlightPosition(targetEl, spotlight, tooltip);

        if (elapsed < durationMs) {
            tourRafId = requestAnimationFrame(tick);
        } else {
            updateSpotlightPosition(targetEl, spotlight, tooltip);
        }
    }

    tourRafId = requestAnimationFrame(tick);
}

function renderTourStep() {
    const step = TOUR_STEPS[currentTourIndex];
    const tooltip = document.getElementById('tourTooltip');
    const spotlight = document.getElementById('tourSpotlight');

    if (step.target === 'mapCard') {
        ensureMapInitialized();
    }

    // Ensure profits are calculated if targeting bestMandiHero
    if (step.target === 'bestMandiHero') {
        const resultsContainer = document.getElementById('resultsContainer');
        const bestMandiHero = document.getElementById('bestMandiHero');
        if (!bestMandiHero || !bestMandiHero.children.length || (resultsContainer && resultsContainer.classList.contains('hidden'))) {
            calculateNetProfits({ isInitial: true });
        }
    }

    let targetEl = document.getElementById(step.target);
    if (!targetEl && step.fallback) {
        targetEl = document.getElementById(step.fallback);
    }

    document.getElementById('tourTitle').textContent = t(step.titleKey);
    document.getElementById('tourBody').textContent = t(step.bodyKey);
    document.getElementById('tourStepCounter').textContent = `${currentTourIndex + 1} / ${TOUR_STEPS.length}`;

    // Update buttons
    document.getElementById('tourPrevBtn').style.display = currentTourIndex === 0 ? 'none' : 'inline-block';
    document.getElementById('tourNextBtn').textContent = currentTourIndex === TOUR_STEPS.length - 1 ? t('tourFinish') : t('tourNext');

    if (targetEl) {
        const parentResults = targetEl.closest('#resultsContainer');
        if (parentResults && parentResults.classList.contains('hidden')) {
            parentResults.classList.remove('hidden');
        }
        if (targetEl.classList.contains('hidden')) {
            targetEl.classList.remove('hidden');
        }

        // 1. Immediately position to avoid initial jump
        updateSpotlightPosition(targetEl, spotlight, tooltip);

        // 2. Smoothly scroll target element into view
        smoothScrollToTarget(targetEl);

        // 3. Keep spotlight and tooltip continuously tracking in lockstep at 60fps/120fps during smooth scroll
        trackSpotlightContinuously(targetEl, spotlight, tooltip, 650);
    }
}

function nextTourStep() {
    if (currentTourIndex < TOUR_STEPS.length - 1) {
        currentTourIndex++;
        renderTourStep();
    } else {
        closeTour();
    }
}

function prevTourStep() {
    if (currentTourIndex > 0) {
        currentTourIndex--;
        renderTourStep();
    }
}

function closeTour() {
    if (tourRafId) cancelAnimationFrame(tourRafId);
    document.getElementById('tourOverlay').classList.add('hidden');
    if (leafletMap) {
        setTimeout(() => leafletMap.invalidateSize(), 200);
    }
}

// Window resize & scroll listeners for tour
window.addEventListener('resize', () => {
    const overlay = document.getElementById('tourOverlay');
    if (overlay && !overlay.classList.contains('hidden')) {
        const step = TOUR_STEPS[currentTourIndex];
        const targetEl = document.getElementById(step.target) || (step.fallback ? document.getElementById(step.fallback) : null);
        if (targetEl) {
            updateSpotlightPosition(targetEl, document.getElementById('tourSpotlight'), document.getElementById('tourTooltip'));
        }
    }
});

window.addEventListener('scroll', () => {
    const overlay = document.getElementById('tourOverlay');
    if (overlay && !overlay.classList.contains('hidden')) {
        const step = TOUR_STEPS[currentTourIndex];
        const targetEl = document.getElementById(step.target) || (step.fallback ? document.getElementById(step.fallback) : null);
        if (targetEl) {
            updateSpotlightPosition(targetEl, document.getElementById('tourSpotlight'), document.getElementById('tourTooltip'));
        }
    }
}, { passive: true });

// ==========================================
// 13. LANGUAGE MODAL & SEEDING (FAST BATCHED)
// ==========================================

function openLanguageModal() {
    const modal = document.getElementById('languageModal');
    const grid = document.getElementById('languageGrid');
    const frag = document.createDocumentFragment();

    LANGUAGES.forEach(lang => {
        const card = document.createElement('button');
        card.type = 'button';
        const isActive = lang.code === currentLanguage;
        card.className = `lang-card ${isActive ? 'active' : ''}`;
        card.setAttribute('aria-pressed', isActive ? 'true' : 'false');
        card.innerHTML = `
            <div class="lang-native">${escapeHtml(lang.native)}</div>
            <div class="lang-eng">${escapeHtml(lang.name)}</div>
            <div class="lang-reg">${escapeHtml(lang.region)}</div>
        `;
        card.addEventListener('click', () => {
            document.querySelectorAll('.lang-card').forEach(c => {
                c.classList.remove('active');
                c.setAttribute('aria-pressed', 'false');
            });
            card.classList.add('active');
            card.setAttribute('aria-pressed', 'true');
            setLanguage(lang.code);
            showToast(`Language switched to ${lang.native} (${lang.name}).`, 'success');
            setTimeout(() => {
                closeLanguageModal(false);
            }, 320);
        });
        frag.appendChild(card);
    });
    grid.innerHTML = '';
    grid.appendChild(frag);

    activateAccessibleModal(modal, '.lang-card.active, #closeLangModalXBtn');
}

window.onLanguageChanged = function(langCode) {
    // 1. Re-render calculator results so that Best Mandi Hero, Insights, and Table/Cards update text
    if (typeof calculateNetProfits === 'function') {
        calculateNetProfits({ isInitial: true, isUserAction: false });
    }

    // 2. Re-render Knapsack Optimizer results
    if (typeof runKnapsackOptimization === 'function') {
        runKnapsackOptimization({ silentWarning: true });
    }

    // 3. Re-render BST price search
    if (typeof runBSTPriceSearch === 'function') {
        runBSTPriceSearch();
    }

    // 4. Update Origin display if user location is set
    const originDisp = document.getElementById('mapOriginDisplay');
    if (originDisp && currentUserLocation) {
        originDisp.innerHTML = `Origin: <strong>${escapeHtml(currentUserLocation.displayName)}</strong>`;
    }

    // 5. Update Navbar language label
    const currentLangObj = LANGUAGES.find(l => l.code === langCode) || LANGUAGES[0];
    const langBtnText = document.getElementById('currentLangLabel');
    if (langBtnText) {
        langBtnText.textContent = currentLangObj.native;
    }

    if (typeof window.syncHeaderStickyState === 'function') {
        requestAnimationFrame(window.syncHeaderStickyState);
    }
};

function closeLanguageModal(andStartTour = false, promptLocation = false) {
    const modal = document.getElementById('languageModal');
    deactivateAccessibleModal(modal);

    const skipCheckbox = document.getElementById('skipIntroCheckbox');
    if (skipCheckbox && skipCheckbox.checked) {
        localStorage.setItem('kisan_skip_intro', 'true');
    }

    if (leafletMap) {
        setTimeout(() => leafletMap.invalidateSize(), 200);
    }

    if (andStartTour) {
        setTimeout(startTour, 350);
    } else if (promptLocation) {
        // Trigger location prompt modal only on explicit Continue, not on Escape/Close dismissal
        if (localStorage.getItem('kisan_loc_modal_dismissed') !== 'true' && localStorage.getItem('kisan_user_location_set') !== 'true') {
            setTimeout(openLocationPromptModal, 350);
        }
    }
}

// ==========================================
// 14. FAST PERFORMANCE HELPERS & LOADING SCREEN
// ==========================================

function debounce(fn, wait = 100) {
    let timeout;
    return function (...args) {
        clearTimeout(timeout);
        timeout = setTimeout(() => fn.apply(this, args), wait);
    };
}

function runLoadingScreen() {
    const loader = document.getElementById('appLoader');
    if (!loader) return;
    const statusEl = document.getElementById('loaderStatusText');
    if (statusEl && typeof t === 'function') {
        statusEl.textContent = t('connectingMandiRates');
    }
    loader.classList.add('loader-hidden');
    loader.style.display = 'none';
}

// ==========================================
// 14B. THEME CONTROLLER (LIGHT & DARK MODE)
// ==========================================

function initTheme() {
    if (typeof window.applyAppTheme === 'function') {
        const savedTheme = localStorage.getItem('kisan_theme') || 
            (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
        window.applyAppTheme(savedTheme, false);
    }
}

function applyTheme(theme, syncMap = true) {
    if (typeof window.applyAppTheme === 'function') {
        window.applyAppTheme(theme, syncMap);
    }
}

// ==========================================
// 14C. LEGAL, TRUST & ABOUT MODAL CONTROLLER
// ==========================================

const LEGAL_MODAL_SECTIONS = {
    about: {
        title: "About Sahi Mandi",
        html: `
            <p><strong>Sahi Mandi</strong> is an agricultural market logistics and profit decision-support web application designed to help Indian farmers compare net earnings across 100+ APMC mandis before dispatching harvest produce.</p>
            <h4>What Sahi Mandi Computes</h4>
            <ul>
                <li><strong>Shortest Highway Routing:</strong> Uses Dijkstra's shortest-path algorithm across national highways and state corridors to estimate road distance from your village or coordinates.</li>
                <li><strong>Transparent Deductions:</strong> Evaluates estimated gross revenue minus diesel freight (including multi-trip fixed loading costs when payload exceeds vehicle capacity), APMC market cess, perishable transit spoilage, or grain bagging overhead.</li>
                <li><strong>Truck Load Optimization:</strong> Uses 0/1 Knapsack dynamic programming to combine multi-crop harvest lots within your truck's legal weight limit.</li>
            </ul>
            <div class="legal-note-box"><strong>Verified Public Sources &amp; Live API:</strong>
                <ul>
                    <li><strong>Government Daily Mandi Prices (Live API):</strong> OGD Platform India (<code>data.gov.in</code>) — Agmarknet Resource <code>9ef84268-d588-465a-a308-a864a43d0070</code> via <code>/api/mandi-prices</code>.</li>
                    <li><strong>Minimum Support Prices (MSP 2026–27):</strong> Directorate of Economics &amp; Statistics (<code>desagri.gov.in</code>) — Soybean ₹5,708/q, Wheat ₹2,585/q, Cotton Medium ₹8,267/q.</li>
                    <li><strong>APMC Statutory Fees:</strong> Lasalgaon APMC official schedule (<code>apmclasalgaon.com</code>) — 1.0% buyer market cess; seller <em>Adat</em> 3% grains / 4% onion / 6% vegetables; Hamali ₹3.40/q + Tolai ₹2.70/q.</li>
                    <li><strong>Indian Commercial Truck Spot Rates &amp; Diesel (Dec 2026):</strong> Full-truckload (FTL) per-km benchmarks (Bolero ₹34/km, Tata 407 ₹45/km, 6W ₹67/km, 10W ₹102/km; Tractor trolley ₹1,150 base + ₹28/km); MH diesel avg ₹98.50/L; +25% rural empty-return backhaul.</li>
                    <li><strong>Macro Problem Context:</strong> NABCONS / MoFPI study — ₹1,52,790 crore annual Indian post-harvest losses (~2.35% of GDP).</li>
                </ul>
            </div>
            <p class="text-xs text-muted">Last Updated: December 2026</p>
        `
    },
    privacy: {
        title: "Privacy Policy",
        html: `
            <p>Sahi Mandi operates primarily in your browser without user accounts or server-side tracking profiles.</p>
            <h4>1. Geolocation &amp; OpenStreetMap Nominatim Disclosure</h4>
            <p>If you click <strong>"Allow Location Permission (GPS)"</strong> or use quick GPS detection, your browser asks for permission to read your device's latitude and longitude coordinates. When granted, Sahi Mandi sends those coordinates directly from your browser to <strong>OpenStreetMap Nominatim</strong> (<code>https://nominatim.openstreetmap.org/reverse</code>) solely for reverse geocoding into a human-readable village, town, or district label. Similarly, pressing Enter on an unrecognized manual search term may query OpenStreetMap Nominatim's search API to locate the nearest highway node.</p>
            <p>Usage of Nominatim is subject to OpenStreetMap's public API privacy terms. Sahi Mandi does not transmit your coordinates to any proprietary backend or store location history on external servers.</p>
            <h4>2. Local Browser Storage</h4>
            <p>We store your theme preference (<code>kisan_theme</code>), selected language (<code>kisan_lang</code>), intro modal dismissal flag, and last selected origin label/coordinates in your browser's <code>localStorage</code> solely to preserve settings across visits.</p>
            <h4>3. Third-Party Map Tiles &amp; Assets</h4>
            <p>Interactive maps load map tiles from OpenStreetMap Humanitarian (HOT) and Esri ArcGIS servers, and typography/map libraries from Google Fonts and unpkg CDN.</p>
            <p class="text-xs text-muted">Last Updated: December 2026 • Maintained by Sahi Mandi Open Agri-Logistics Project</p>
        `
    },
    terms: {
        title: "Terms of Service & Disclaimer",
        html: `
            <h4>1. Agricultural Pricing &amp; Market Data Disclaimer</h4>
            <p>When a <code>data.gov.in</code> API key is configured, Sahi Mandi fetches live daily Agmarknet modal prices. Without a key, Sahi Mandi displays cited <strong>December 2026 benchmark values</strong> anchored to Government of India MSP 2026–27 (<code>desagri.gov.in</code>) and published APMC spot ranges — zero synthetic random price ticks. Always verify morning auction rates before dispatch.</p>
            <h4>2. Routing, Freight &amp; Liability Disclaimer</h4>
            <p>Highway distances, transit durations, diesel freight rates, toll exclusions, spoilage rates, and bagging estimates are simplified modeling approximations. Actual transport costs depend on fuel fluctuations, highway tolls, weather, road closures, vehicle condition, loading labor, and crop moisture/grade inspections.</p>
            <p class="legal-note-box"><strong>Important:</strong> Always confirm live commodity rates, arrival rules, and APMC charges directly with your local mandi office or licensed commission agent before transporting produce. Sahi Mandi is provided "as is" without warranties of any kind, and its authors accept no liability for trading losses, transit spoilage, route delays, or financial decisions made using these estimates.</p>
        `
    },
    contact: {
        title: "Contact & Data Feedback",
        html: `
            <p><strong>Sahi Mandi Open Agri-Logistics Project</strong> welcomes corrections for APMC mandi coordinates, market cess rates, state highway links, and regional language translations.</p>
            <ul>
                <li><strong>Issue Tracker &amp; Feedback:</strong> <a href="https://github.com/bariiqmalik/kisan-mandi-connect/issues" target="_blank" rel="noopener noreferrer">github.com/bariiqmalik/kisan-mandi-connect/issues</a></li>
                <li><strong>Maintainer:</strong> Sahi Mandi Open Agri-Logistics Project (community-maintained open agricultural routing repository).</li>
                <li><strong>Live Rate Verification:</strong> For official daily mandi arrivals and modal prices, consult your state Agricultural Marketing Board or the national e-NAM / Agmarknet portals before dispatch.</li>
                <li><strong>Reporting Issues:</strong> Please include your origin district, selected crop, vehicle type, and target mandi name when reporting a routing or calculation issue.</li>
            </ul>
        `
    }
};

function openLegalModal(tab = 'about') {
    const modal = document.getElementById('infoLegalModal');
    const titleEl = document.getElementById('infoModalTitle');
    const bodyEl = document.getElementById('legalModalBody');
    const section = LEGAL_MODAL_SECTIONS[tab] || LEGAL_MODAL_SECTIONS.about;
    const titleKeyMap = {
        about: 'legalAbout',
        privacy: 'legalPrivacy',
        terms: 'legalTerms',
        contact: 'legalContact'
    };

    if (titleEl) {
        const localizedTitle = (typeof t === 'function' && titleKeyMap[tab]) ? t(titleKeyMap[tab]) : section.title;
        titleEl.textContent = localizedTitle || section.title;
    }
    if (bodyEl) {
        const nonEnBanner = (typeof currentLanguage !== 'undefined' && currentLanguage !== 'en' && typeof t === 'function')
            ? `<p class="legal-note-box">${escapeHtml(t('legalModalEnglishNote'))}</p>`
            : '';
        bodyEl.innerHTML = `${nonEnBanner}<div class="legal-english-body" dir="ltr">${section.html}</div>`;
    }

    document.querySelectorAll('.legal-tab-btn').forEach(btn => {
        const isActive = btn.getAttribute('data-legal-tab') === tab;
        btn.classList.toggle('active', isActive);
        btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
    });

    if (modal) {
        activateAccessibleModal(modal, '#closeLegalModalBtn');
    }
}

function closeLegalModal() {
    const modal = document.getElementById('infoLegalModal');
    deactivateAccessibleModal(modal);
}

// ==========================================
// 15. INITIALIZATION & HIGH PERFORMANCE EVENTS
// ==========================================

document.addEventListener('DOMContentLoaded', () => {
    // 0. Initialize theme (Dark / Light)
    initTheme();

    // 1. Launch Splash Loading Screen
    runLoadingScreen();

    // 2. Fast batched dropdown seeding
    const villageSelect = document.getElementById('villageSelect');
    const villageFrag = document.createDocumentFragment();
    VILLAGES.forEach(v => {
        const opt = document.createElement('option');
        opt.value = v.name;
        opt.textContent = `${v.name} (${v.district}, ${v.state})`;
        villageFrag.appendChild(opt);
    });
    villageSelect.innerHTML = '';
    villageSelect.appendChild(villageFrag);

    // Initialize Pan-India Location Autocomplete
    initLocationAutocomplete();

    // Restore saved user location if available
    const savedLocStr = localStorage.getItem('kisan_last_loc');
    if (savedLocStr) {
        try {
            const savedLoc = JSON.parse(savedLocStr);
            if (savedLoc && savedLoc.lat && savedLoc.lng) {
                setUserLocation(savedLoc.lat, savedLoc.lng, savedLoc.displayName, savedLoc.source, { silent: true });
            }
        } catch (e) {}
    }

    // Populate Crop Badges
    const cropSelect = document.getElementById('cropSelect');
    const bstCropSelect = document.getElementById('bstCropSelect');
    const cropFrag = document.createDocumentFragment();
    const bstCropFrag = document.createDocumentFragment();

    for (const [key, crop] of Object.entries(CROPS)) {
        const opt = document.createElement('option');
        opt.value = key;
        opt.textContent = `${crop.icon} ${crop.name} · ₹${crop.basePrice}/q`;
        cropFrag.appendChild(opt);

        const bstOpt = opt.cloneNode(true);
        bstCropFrag.appendChild(bstOpt);
    }
    cropSelect.innerHTML = '';
    bstCropSelect.innerHTML = '';
    cropSelect.appendChild(cropFrag);
    bstCropSelect.appendChild(bstCropFrag);

    // Restore saved calculator preferences (crop, qty, vehicle, algo)
    const quantityInput = document.getElementById('quantityInput');
    const vehicleSelect = document.getElementById('vehicleSelect');
    const algoSelect = document.getElementById('algoSelect');
    try {
        const savedCalcStr = localStorage.getItem('kisan_calc_prefs');
        if (savedCalcStr) {
            const prefs = JSON.parse(savedCalcStr);
            if (prefs.crop && CROPS[prefs.crop] && cropSelect) cropSelect.value = prefs.crop;
            if (prefs.quantity && Number(prefs.quantity) > 0 && quantityInput) quantityInput.value = prefs.quantity;
            if (prefs.vehicle && VEHICLES[prefs.vehicle] && vehicleSelect) vehicleSelect.value = prefs.vehicle;
            if (prefs.algo && algoSelect && (prefs.algo === 'QUICK' || prefs.algo === 'MERGE')) algoSelect.value = prefs.algo;
        }
    } catch (e) {}

    function saveCalcPrefs() {
        try {
            localStorage.setItem('kisan_calc_prefs', JSON.stringify({
                crop: cropSelect ? cropSelect.value : 'ONION',
                quantity: quantityInput ? quantityInput.value : '20',
                vehicle: vehicleSelect ? vehicleSelect.value : 'TRACTOR',
                algo: algoSelect ? algoSelect.value : 'QUICK'
            }));
        } catch (e) {}
    }

    // Set initial language
    const savedLang = localStorage.getItem('kisan_lang') || 'en';
    setLanguage(savedLang);

    // Lazy-initialize heavy Leaflet Map & highway network when map section enters viewport or is interacted with
    const mapSectionEl = document.getElementById('graphVisualizerSection');
    if (mapSectionEl && 'IntersectionObserver' in window) {
        mapInitObserver = new IntersectionObserver((entries) => {
            if (entries.some(entry => entry.isIntersecting)) {
                ensureMapInitialized();
            }
        }, { rootMargin: '400px 0px' });
        mapInitObserver.observe(mapSectionEl);
    } else {
        setTimeout(ensureMapInitialized, 800);
    }

    const mapSearchInput = document.getElementById('mapMandiSearchInput');
    if (mapSearchInput) {
        mapSearchInput.addEventListener('focus', () => ensureMapInitialized(), { once: true });
    }

    // Initial silent calculations (no auto-scroll on boot)
    initKnapsackMandiSelect();
    calculateNetProfits({ isInitial: true });
    syncKnapsackWithActiveState();
    runBSTPriceSearch();

    // Start real-time live APMC auction rate engine & ticker
    initLiveMarketFeed();

    const tickerTrack = document.getElementById('tickerTrack');
    if (tickerTrack) {
        tickerTrack.addEventListener('click', (e) => {
            const item = e.target.closest('.ticker-item[data-focus-mandi]');
            if (item) {
                focusMandiOnMap(item.getAttribute('data-focus-mandi'));
            }
        });
    }

    // Keep intro modals hidden on initial boot; user can open via header navigation buttons
    const modal = document.getElementById('languageModal');
    if (modal) {
        modal.classList.add('hidden');
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeLanguageModal(false);
        });
    }
    const locModal = document.getElementById('locationPromptModal');
    if (locModal) {
        locModal.classList.add('hidden');
        locModal.addEventListener('click', (e) => {
            if (e.target === locModal) closeLocationPromptModal();
        });
    }

    // Top-15 / Show All 109 pagination button
    const toggleAllBtn = document.getElementById('btnToggleAllMandis');
    if (toggleAllBtn) {
        toggleAllBtn.addEventListener('click', () => {
            showAllMandis = !showAllMandis;
            syncActiveResultsView();
        });
    }

    // Table vs Card view switcher
    const viewTableBtn = document.getElementById('viewTableBtn');
    const viewCardsBtn = document.getElementById('viewCardsBtn');
    const tableViewWrapper = document.getElementById('tableViewWrapper');
    const cardsViewWrapper = document.getElementById('cardsViewWrapper');

    if (viewTableBtn && viewCardsBtn) {
        let userChoseViewMode = false;

        function setResultsViewMode(mode, manual = false) {
            if (manual) userChoseViewMode = true;
            const useCards = mode === 'cards';
            viewCardsBtn.classList.toggle('active-view', useCards);
            viewTableBtn.classList.toggle('active-view', !useCards);
            tableViewWrapper.classList.toggle('hidden', useCards);
            cardsViewWrapper.classList.toggle('hidden', !useCards);
            if (useCards && cardsRenderPending) syncActiveResultsView();
            if (!useCards && tableRenderPending) syncActiveResultsView();
        }

        viewTableBtn.addEventListener('click', () => setResultsViewMode('table', true));
        viewCardsBtn.addEventListener('click', () => setResultsViewMode('cards', true));

        if (window.innerWidth <= 1080 && !userChoseViewMode) {
            setResultsViewMode('cards', false);
        }
    }

    // Mobile Hamburger Menu
    const mobileNavToggle = document.getElementById('mobileNavToggle');
    const mainNavLinks = document.getElementById('mainNavLinks');
    if (mobileNavToggle && mainNavLinks) {
        mobileNavToggle.setAttribute('aria-expanded', 'false');
        mobileNavToggle.addEventListener('click', () => {
            const isOpen = mainNavLinks.classList.toggle('mobile-open');
            mobileNavToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        });

        // Close menu on link click
        mainNavLinks.querySelectorAll('a').forEach(a => {
            a.addEventListener('click', () => {
                mainNavLinks.classList.remove('mobile-open');
                mobileNavToggle.setAttribute('aria-expanded', 'false');
            });
        });

        const mobileDrawerTourBtn = document.getElementById('mobileDrawerTourBtn');
        if (mobileDrawerTourBtn) {
            mobileDrawerTourBtn.addEventListener('click', () => {
                mainNavLinks.classList.remove('mobile-open');
                mobileNavToggle.setAttribute('aria-expanded', 'false');
                startTour();
            });
        }
    }

    // Tour close events
    const tourOverlay = document.getElementById('tourOverlay');
    const tourOverlayCloseBtn = document.getElementById('tourOverlayCloseBtn');
    const tourTooltipCloseBtn = document.getElementById('tourTooltipCloseBtn');

    if (tourOverlayCloseBtn) tourOverlayCloseBtn.addEventListener('click', closeTour);
    if (tourTooltipCloseBtn) tourTooltipCloseBtn.addEventListener('click', closeTour);
    if (tourOverlay) {
        tourOverlay.addEventListener('click', (e) => {
            if (e.target.id === 'tourOverlay') closeTour();
        });
    }

    // Event listeners with fast debouncing
    const debouncedCalculate = debounce(() => {
        saveCalcPrefs();
        calculateNetProfits({ isUserAction: true });
    }, 100);
    if (quantityInput) {
        quantityInput.addEventListener('input', debouncedCalculate);
    }

    const handleCalcSubmit = async function(e) {
        if (e) e.preventDefault();
        saveCalcPrefs();
        const errorAlert = document.getElementById('errorAlert');
        if (errorAlert) errorAlert.classList.add('hidden');
        const manualInput = document.getElementById('manualLocationInput');
        const typedOrigin = manualInput ? manualInput.value.trim() : '';
        if (manualInput && typedOrigin && normalizeLocationQuery(typedOrigin) !== normalizeLocationQuery(currentUserLocation.displayName)) {
            const res = await resolveLocationQuery(typedOrigin, { allowGeocode: true, flyMap: true });
            if (res.superseded || res.reason === 'aborted') return;
            if (!res.ok) {
                if (errorAlert) {
                    errorAlert.textContent = `Could not resolve origin "${typedOrigin}". Select a matching location, use GPS, or pick on the map.`;
                    errorAlert.classList.remove('hidden');
                }
                setStaleResultsState(true);
                showToast(`Could not resolve origin "${typedOrigin}".`, 'warning');
                return;
            }
        }
        calculateNetProfits({ isUserAction: true });
    }

    const profitCalcForm = document.getElementById('profitCalcForm');
    if (profitCalcForm) {
        profitCalcForm.addEventListener('submit', handleCalcSubmit);
    } else {
        const calcBtn = document.getElementById('btnCalculate');
        if (calcBtn) calcBtn.addEventListener('click', handleCalcSubmit);
    }

    cropSelect.addEventListener('change', () => { saveCalcPrefs(); calculateNetProfits({ isUserAction: true }); });
    villageSelect.addEventListener('change', () => calculateNetProfits({ isUserAction: true }));
    vehicleSelect.addEventListener('change', () => { saveCalcPrefs(); calculateNetProfits({ isUserAction: true }); });
    algoSelect.addEventListener('change', () => { saveCalcPrefs(); calculateNetProfits({ isUserAction: true }); });

    // Real-world Logistics & APMC Cost Control listeners
    const onLogisticsChange = () => {
        const dVal = parseFloat(document.getElementById('dieselPriceInput')?.value || '');
        if (Number.isFinite(dVal) && dVal >= 60 && dVal <= 150) LOGISTICS_CONFIG.dieselPricePerLitre = dVal;
        const rRaw = document.getElementById('customRateInput')?.value.trim() || '';
        const rVal = parseFloat(rRaw);
        LOGISTICS_CONFIG.customRatePerKm = (rRaw && Number.isFinite(rVal) && rVal >= 10 && rVal <= 300) ? rVal : null;
        LOGISTICS_CONFIG.includeBackhaul = Boolean(document.getElementById('chkBackhaul')?.checked);
        LOGISTICS_CONFIG.includeTolls = Boolean(document.getElementById('chkTolls')?.checked);
        LOGISTICS_CONFIG.includeAdatHandling = Boolean(document.getElementById('chkAdatHandling')?.checked);
        LOGISTICS_CONFIG.includeBuyerCess = Boolean(document.getElementById('chkBuyerCess')?.checked);
        saveLogisticsPrefs();
        calculateNetProfits({ isUserAction: false });
    };
    ['dieselPriceInput', 'customRateInput', 'chkBackhaul', 'chkTolls', 'chkAdatHandling', 'chkBuyerCess'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.addEventListener('change', onLogisticsChange);
    });

    // Live Agmarknet API Modal listeners
    const openLiveApiModal = () => {
        const modal = document.getElementById('liveApiModal');
        const input = document.getElementById('dataGovKeyInput');
        if (input) {
            try { input.value = localStorage.getItem(BENCHMARK_META.storageKeyApi) || ''; } catch (e) {}
        }
        const fb = document.getElementById('liveApiFeedback');
        if (fb) fb.classList.add('hidden');
        if (modal) {
            modal.classList.remove('hidden');
            activateAccessibleModal(modal, '#closeLiveApiModalBtn');
        }
    };
    const closeLiveApiModal = () => {
        const modal = document.getElementById('liveApiModal');
        if (modal) {
            modal.classList.add('hidden');
            deactivateAccessibleModal(modal);
        }
    };
    ['btnOpenLiveApi', 'btnBannerLiveApi'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.addEventListener('click', openLiveApiModal);
    });
    const btnBannerSources = document.getElementById('btnBannerSources');
    if (btnBannerSources) btnBannerSources.addEventListener('click', () => openLegalModal('about'));
    const closeLiveApiBtn = document.getElementById('closeLiveApiModalBtn');
    if (closeLiveApiBtn) closeLiveApiBtn.addEventListener('click', closeLiveApiModal);

    const btnFetchLive = document.getElementById('btnFetchLivePrices');
    if (btnFetchLive) {
        btnFetchLive.addEventListener('click', async () => {
            const key = (document.getElementById('dataGovKeyInput')?.value || '').trim();
            const fb = document.getElementById('liveApiFeedback');
            if (!key) {
                if (fb) {
                    fb.className = 'alert alert-warning';
                    fb.textContent = 'Paste a free API key from data.gov.in first.';
                    fb.classList.remove('hidden');
                }
                return;
            }
            btnFetchLive.disabled = true;
            btnFetchLive.textContent = 'Fetching live prices...';
            const res = await syncLiveAgmarknetPrices(key);
            btnFetchLive.disabled = false;
            btnFetchLive.textContent = 'Fetch Live Agmarknet Prices';
            if (res.ok && res.connected) {
                try { localStorage.setItem(BENCHMARK_META.storageKeyApi, key); } catch (e) {}
                if (fb) {
                    fb.className = 'alert alert-success';
                    fb.textContent = `Connected! Matched ${res.matched} live mandi-crop quotes from Agmarknet (${res.arrivalDate || 'latest'}).`;
                    fb.classList.remove('hidden');
                }
                showToast(`Live Agmarknet connected (${res.matched} quotes)!`, 'success');
            } else {
                if (fb) {
                    fb.className = 'alert alert-error';
                    fb.textContent = res.error || res.message || 'Could not fetch live data.';
                    fb.classList.remove('hidden');
                }
            }
        });
    }
    const btnClearKey = document.getElementById('btnClearLiveApiKey');
    if (btnClearKey) {
        btnClearKey.addEventListener('click', () => {
            try { localStorage.removeItem(BENCHMARK_META.storageKeyApi); } catch (e) {}
            const inp = document.getElementById('dataGovKeyInput');
            if (inp) inp.value = '';
            BENCHMARK_META.mode = 'benchmark';
            BENCHMARK_META.matchedLiveCount = 0;
            Object.values(MANDIS).forEach(m => { if (m.liveMeta) delete m.liveMeta; });
            updateDataStatusUI();
            updateLiveTickerUI();
            closeLiveApiModal();
            showToast('Reset to Dec 2026 GoI MSP & Spot FTL benchmarks.', 'info');
        });
    }

    document.getElementById('btnExportCSV').addEventListener('click', exportCSV);
    document.getElementById('btnPrintReport').addEventListener('click', () => window.print());
    const btnShareWhatsApp = document.getElementById('btnShareWhatsApp');
    if (btnShareWhatsApp) {
        btnShareWhatsApp.addEventListener('click', () => {
            if (!lastRankedResults || !lastRankedResults.length) return;
            const best = lastRankedResults[0];
            const originTxt = getOriginDisplayName(lastOriginVillage);
            const modeLabel = BENCHMARK_META.mode === 'live-agmarknet' ? `Live Agmarknet (${BENCHMARK_META.arrivalDate})` : 'Dec 2026 MSP & Spot FTL Benchmark';
            const msg = `Sahi Mandi (${originTxt}): Best market for ${best.crop.name} (${best.quantity} qtl) is ${best.mandi.name} (${best.distanceKm.toFixed(0)} km) — Est. Net Profit ₹${best.netProfit.toLocaleString('en-IN')} [${modeLabel}; verify morning bids before dispatch].`;
            window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
        });
    }
    document.getElementById('btnOptimizeTruck').addEventListener('click', () => runKnapsackOptimization({ silentWarning: false }));
    const truckCapInput = document.getElementById('truckCapacityInput');
    if (truckCapInput) {
        truckCapInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                runKnapsackOptimization({ silentWarning: false });
            }
        });
    }
    document.getElementById('btnSearchBST').addEventListener('click', () => runBSTPriceSearch(true));
    ['bstMinPrice', 'bstMaxPrice'].forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            el.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    runBSTPriceSearch(true);
                }
            });
        }
    });
    const themeToggleBtn = document.getElementById('themeToggleBtn');
    if (themeToggleBtn && typeof window.toggleAppTheme === 'function') {
        themeToggleBtn.addEventListener('click', window.toggleAppTheme);
    }
    const knapMandiSelect = document.getElementById('knapMandiSelect');
    if (knapMandiSelect) {
        knapMandiSelect.addEventListener('change', (e) => onKnapsackMandiChange(e.target.value));
    }
    const btnDispatchTruckMap = document.getElementById('btnDispatchTruckMap');
    if (btnDispatchTruckMap) {
        btnDispatchTruckMap.addEventListener('click', dispatchTruckToMap);
    }
    const closeLocModalXBtn = document.getElementById('closeLocModalXBtn');
    if (closeLocModalXBtn) {
        closeLocModalXBtn.addEventListener('click', closeLocationPromptModal);
    }
    document.getElementById('langModalBtn').addEventListener('click', openLanguageModal);
    document.getElementById('tourBtn').addEventListener('click', startTour);

    // Legal / Trust / About Footer & Modal Events
    document.querySelectorAll('.footer-link-btn[data-legal-tab], .legal-tab-btn[data-legal-tab]').forEach(btn => {
        btn.addEventListener('click', () => {
            openLegalModal(btn.getAttribute('data-legal-tab'));
        });
    });
    const closeLegalBtn = document.getElementById('closeLegalModalBtn');
    if (closeLegalBtn) closeLegalBtn.addEventListener('click', closeLegalModal);
    const infoLegalModal = document.getElementById('infoLegalModal');
    if (infoLegalModal) {
        infoLegalModal.addEventListener('click', (e) => {
            if (e.target.id === 'infoLegalModal') closeLegalModal();
        });
    }
    document.addEventListener('keydown', (e) => {
        const activeModal = getOpenAccessibleModal();
        if (e.key === 'Tab' && activeModal) {
            const focusables = Array.from(activeModal.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'))
                .filter(el => el.offsetParent !== null);
            if (focusables.length > 0) {
                const first = focusables[0];
                const last = focusables[focusables.length - 1];
                if (e.shiftKey && (!activeModal.contains(document.activeElement) || document.activeElement === first)) {
                    e.preventDefault();
                    last.focus();
                } else if (!e.shiftKey && (!activeModal.contains(document.activeElement) || document.activeElement === last)) {
                    e.preventDefault();
                    first.focus();
                }
            }
            return;
        }
        if (e.key !== 'Escape') return;
        if (tourOverlay && !tourOverlay.classList.contains('hidden')) {
            closeTour();
        } else if (activeModal === infoLegalModal) {
            closeLegalModal();
        } else if (activeModal === locModal) {
            closeLocationPromptModal();
        } else if (activeModal === modal) {
            closeLanguageModal(false, false);
        } else if (mainNavLinks && mainNavLinks.classList.contains('mobile-open')) {
            mainNavLinks.classList.remove('mobile-open');
            if (mobileNavToggle) {
                mobileNavToggle.setAttribute('aria-expanded', 'false');
                mobileNavToggle.focus();
            }
        }
    });

    // Active header navigation scroll-spy
    const navLinks = Array.from(document.querySelectorAll('.header-nav a.nav-item[href^="#"]'));
    if (navLinks.length && 'IntersectionObserver' in window) {
        const navTargets = navLinks
            .map(a => ({ link: a, section: document.querySelector(a.getAttribute('href')) }))
            .filter(item => item.section);
        const spyObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                const match = navTargets.find(t => t.section === entry.target);
                if (!match) return;
                navLinks.forEach(l => l.classList.remove('active'));
                match.link.classList.add('active');
            });
        }, { rootMargin: '-25% 0px -60% 0px' });
        navTargets.forEach(t => spyObserver.observe(t.section));
    }
    
    // Map View & Layer Control Event Listeners
    const btnAllIndia = document.getElementById('btnViewAllIndia');
    const btnMaharashtra = document.getElementById('btnViewMaharashtra');
    const btnFocusRoute = document.getElementById('btnFocusRoute');
    if (btnAllIndia) btnAllIndia.addEventListener('click', () => focusMapView('india'));
    if (btnMaharashtra) btnMaharashtra.addEventListener('click', () => focusMapView('maharashtra'));
    if (btnFocusRoute) btnFocusRoute.addEventListener('click', () => focusMapView('route'));

    const btnLayerVoyager = document.getElementById('btnLayerVoyager');
    const btnLayerDark = document.getElementById('btnLayerDark');
    const btnLayerSatellite = document.getElementById('btnLayerSatellite');
    if (btnLayerVoyager) btnLayerVoyager.addEventListener('click', () => switchMapLayer('voyager'));
    if (btnLayerDark) btnLayerDark.addEventListener('click', () => switchMapLayer('dark'));
    if (btnLayerSatellite) btnLayerSatellite.addEventListener('click', () => switchMapLayer('satellite'));

    // Quick GPS & Map Pick Buttons
    const btnGpsQuick = document.getElementById('btnGpsQuick');
    if (btnGpsQuick) btnGpsQuick.addEventListener('click', () => requestUserGeolocation(false));

    const btnMapPickQuick = document.getElementById('btnMapPickQuick');
    if (btnMapPickQuick) btnMapPickQuick.addEventListener('click', startMapPickMode);

    const btnMapPickOrigin = document.getElementById('btnMapPickOrigin');
    if (btnMapPickOrigin) btnMapPickOrigin.addEventListener('click', () => {
        if (isMapPickingMode) endMapPickMode();
        else startMapPickMode();
    });

    const btnCancelMapPick = document.getElementById('btnCancelMapPick');
    if (btnCancelMapPick) btnCancelMapPick.addEventListener('click', endMapPickMode);

    // Location Permission Modal Actions
    const btnModalAllowGps = document.getElementById('btnModalAllowGps');
    if (btnModalAllowGps) btnModalAllowGps.addEventListener('click', () => requestUserGeolocation(false));

    const btnModalSelectMap = document.getElementById('btnModalSelectMap');
    if (btnModalSelectMap) btnModalSelectMap.addEventListener('click', startMapPickMode);

    const btnModalSkipDefault = document.getElementById('btnModalSkipDefault');
    if (btnModalSkipDefault) btnModalSkipDefault.addEventListener('click', () => {
        closeLocationPromptModal();
        showToast("Using default origin: Junnar (Pune Valley)", "info");
    });

    const headerEl = document.querySelector('.app-header');
    const syncHeaderStickyState = () => {
        if (headerEl) headerEl.classList.toggle('header-unstick', headerEl.getBoundingClientRect().height > 110);
    };
    window.syncHeaderStickyState = syncHeaderStickyState;
    syncHeaderStickyState();
    if (headerEl && typeof ResizeObserver !== 'undefined') {
        new ResizeObserver(syncHeaderStickyState).observe(headerEl);
    }

    // Handle responsive window resize on map with debounce
    window.addEventListener('resize', debounce(() => {
        syncHeaderStickyState();
        if (leafletMap) leafletMap.invalidateSize();
    }, 150));

    // Intro Modal dual buttons
    const startTourFromModalBtn = document.getElementById('startTourFromModalBtn');
    if (startTourFromModalBtn) {
        startTourFromModalBtn.addEventListener('click', () => closeLanguageModal(true));
    }
    const closeLangModalBtn = document.getElementById('closeLangModalBtn');
    if (closeLangModalBtn) {
        closeLangModalBtn.addEventListener('click', () => closeLanguageModal(false, true));
    }
    const closeLangModalXBtn = document.getElementById('closeLangModalXBtn');
    if (closeLangModalXBtn) {
        closeLangModalXBtn.addEventListener('click', () => closeLanguageModal(false, false));
    }

    document.getElementById('tourNextBtn').addEventListener('click', nextTourStep);
    document.getElementById('tourPrevBtn').addEventListener('click', prevTourStep);
    document.getElementById('tourSkipBtn').addEventListener('click', closeTour);

    if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('sw.js').catch(() => {});
        });
    }
});
