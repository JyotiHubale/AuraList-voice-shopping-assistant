/**
 * Shopping List Store and Product Recommendations Engine
 */

// Mock Product Catalog
export const CATALOG = [
  // Dairy
  { id: 'c1', name: 'Organic Milk', brand: 'Horizon', price: 4.99, size: '1 Gallon', category: 'Dairy' },
  { id: 'c2', name: 'Almond Milk', brand: 'Silk', price: 3.49, size: '64 oz', category: 'Dairy' },
  { id: 'c3', name: 'Oat Milk', brand: 'Oatly', price: 4.29, size: '64 oz', category: 'Dairy' },
  { id: 'c4', name: 'Greek Yogurt', brand: 'Chobani', price: 1.25, size: '5.3 oz', category: 'Dairy' },
  { id: 'c5', name: 'Salted Butter', brand: 'Land O Lakes', price: 3.99, size: '1 lb', category: 'Dairy' },
  { id: 'c6', name: 'Cheddar Cheese', brand: 'Tillamook', price: 4.49, size: '8 oz', category: 'Dairy' },
  { id: 'c7', name: 'Organic Eggs', brand: 'Eggland\'s Best', price: 3.89, size: '1 Dozen', category: 'Dairy' },
  
  // Produce
  { id: 'c8', name: 'Organic Apples', brand: 'Fresh Field', price: 3.99, size: '3 lb bag', category: 'Produce' },
  { id: 'c9', name: 'Bananas', brand: 'Dole', price: 1.89, size: '1 bunch', category: 'Produce' },
  { id: 'c10', name: 'Organic Strawberries', brand: 'Driscoll\'s', price: 2.99, size: '1 lb', category: 'Produce' },
  { id: 'c11', name: 'Organic Spinach', brand: 'Earthbound', price: 3.29, size: '5 oz', category: 'Produce' },
  { id: 'c12', name: 'Avocados', brand: 'Hass', price: 0.99, size: '1 count', category: 'Produce' },
  { id: 'c13', name: 'Watermelon', brand: 'Sweet Farms', price: 5.49, size: '1 count', category: 'Produce' },
  { id: 'c14', name: 'Sweet Potatoes', brand: 'Organic Valley', price: 2.49, size: '3 lb bag', category: 'Produce' },
  
  // Bakery
  { id: 'c15', name: 'Whole Wheat Bread', brand: 'Oroweat', price: 3.89, size: '24 oz', category: 'Bakery' },
  { id: 'c16', name: 'White Bread', brand: 'Wonder', price: 2.49, size: '20 oz', category: 'Bakery' },
  { id: 'c17', name: 'Bagels', brand: 'Thomas', price: 3.69, size: '6 count', category: 'Bakery' },
  { id: 'c18', name: 'Gluten-Free Bread', brand: 'Schar', price: 5.29, size: '14 oz', category: 'Bakery' },
  
  // Pantry
  { id: 'c19', name: 'Organic Olive Oil', brand: 'Pompeian', price: 8.99, size: '16 oz', category: 'Pantry' },
  { id: 'c20', name: 'White Rice', brand: 'Mahatma', price: 1.99, size: '2 lb', category: 'Pantry' },
  { id: 'c21', name: 'Pasta Spaghetti', brand: 'Barilla', price: 1.49, size: '16 oz', category: 'Pantry' },
  { id: 'c22', name: 'Tomato Sauce', brand: 'Hunt\'s', price: 0.89, size: '8 oz', category: 'Pantry' },
  { id: 'c23', name: 'Sugar', brand: 'Domino', price: 2.79, size: '4 lb', category: 'Pantry' },
  { id: 'c24', name: 'Stevia Sweetener', brand: 'In the Raw', price: 3.49, size: '40 packets', category: 'Pantry' },
  
  // Snacks
  { id: 'c25', name: 'Potato Chips', brand: 'Lay\'s', price: 3.50, size: '8 oz', category: 'Snacks' },
  { id: 'c26', name: 'Chocolate Chip Cookies', brand: 'Chips Ahoy', price: 3.29, size: '13 oz', category: 'Snacks' },
  { id: 'c27', name: 'Dark Chocolate Bar', brand: 'Lindt', price: 2.75, size: '3.5 oz', category: 'Snacks' },
  { id: 'c28', name: 'Mixed Nuts', brand: 'Planters', price: 5.99, size: '10.3 oz', category: 'Snacks' },
  
  // Beverages
  { id: 'c29', name: 'Spring Water', brand: 'Poland Spring', price: 4.99, size: '24 pack', category: 'Beverages' },
  { id: 'c30', name: 'Orange Juice', brand: 'Tropicana', price: 3.99, size: '52 oz', category: 'Beverages' },
  { id: 'c31', name: 'Diet Soda', brand: 'Coca-Cola', price: 1.99, size: '2 Liter', category: 'Beverages' },
  { id: 'c32', name: 'Coca-Cola Soda', brand: 'Coca-Cola', price: 2.29, size: '2 Liter', category: 'Beverages' },
  { id: 'c33', name: 'Green Tea', brand: 'Bigelow', price: 2.89, size: '20 bags', category: 'Beverages' },
  { id: 'c34', name: 'Hot Cocoa Mix', brand: 'Swiss Miss', price: 2.49, size: '8 count', category: 'Beverages' },
  
  // Household & Personal Care
  { id: 'c35', name: 'Colgate Toothpaste', brand: 'Colgate', price: 3.29, size: '6 oz', category: 'Household' },
  { id: 'c36', name: 'Sensodyne Toothpaste', brand: 'Sensodyne', price: 5.99, size: '4 oz', category: 'Household' },
  { id: 'c37', name: 'Paper Towels', brand: 'Bounty', price: 9.99, size: '6 rolls', category: 'Household' },
  { id: 'c38', name: 'Dish Soap', brand: 'Dawn', price: 2.99, size: '18 oz', category: 'Household' },
  { id: 'c39', name: 'Shampoo', brand: 'Pantene', price: 4.49, size: '12 oz', category: 'Household' }
];

// Substitutes Dictionary
export const SUBSTITUTES = {
  'milk': { name: 'Almond Milk', replacementId: 'c2', reason: 'plant-based alternative' },
  'regular milk': { name: 'Almond Milk', replacementId: 'c2', reason: 'plant-based alternative' },
  'cow milk': { name: 'Oat Milk', replacementId: 'c3', reason: 'creamy plant-based alternative' },
  'sugar': { name: 'Stevia Sweetener', replacementId: 'c24', reason: 'zero-calorie sweetener' },
  'white bread': { name: 'Whole Wheat Bread', replacementId: 'c15', reason: 'healthier high-fiber alternative' },
  'bread': { name: 'Whole Wheat Bread', replacementId: 'c15', reason: 'high-fiber option' },
  'soda': { name: 'Diet Soda', replacementId: 'c31', reason: 'sugar-free soda option' },
  'coca cola': { name: 'Diet Soda', replacementId: 'c31', reason: 'sugar-free alternative' },
  'coke': { name: 'Diet Soda', replacementId: 'c31', reason: 'sugar-free alternative' },
  'butter': { name: 'Margarine/Olive Oil', replacementId: 'c19', reason: 'cholesterol-free alternative' },
  'toothpaste': { name: 'Sensodyne Toothpaste', replacementId: 'c36', reason: 'for sensitive teeth' }
};

// Category mapping helper
const CATEGORY_KEYWORDS = {
  Produce: ['apple', 'apples', 'banana', 'bananas', 'strawberry', 'strawberries', 'spinach', 'avocado', 'avocados', 'tomato', 'potato', 'watermelon', 'onion', 'fruit', 'vegetable', 'corn', 'pear', 'grape', 'सेब', 'केला', 'सब्जी', 'फल'],
  Dairy: ['milk', 'yogurt', 'cheese', 'butter', 'egg', 'eggs', 'cream', 'dahi', 'doodh', 'makkhan', 'paneer', 'दूध', 'दही', 'मक्खन', 'अंडा', 'पनीर'],
  Bakery: ['bread', 'bagel', 'bagels', 'bun', 'toast', 'croissant', 'tortilla', 'roti', 'double roti', 'रोटी', 'ब्रेड'],
  Pantry: ['oil', 'olive oil', 'rice', 'pasta', 'spaghetti', 'flour', 'sugar', 'salt', 'sauce', 'honey', 'spice', 'spices', 'atta', 'chawal', 'dal', 'cheeni', 'तेल', 'चावल', 'आटा', 'चीनी', 'नमक'],
  Snacks: ['chip', 'chips', 'cookie', 'cookies', 'chocolate', 'nuts', 'popcorn', 'candy', 'snack', 'snacks', 'namkeen', 'biscuits', 'चॉकलेट', 'चिप्स', 'बिस्कुट'],
  Beverages: ['water', 'juice', 'soda', 'coke', 'cola', 'tea', 'coffee', 'beer', 'wine', 'chaai', 'paani', 'पानी', 'चाय', 'सोडा'],
  Household: ['toothpaste', 'brush', 'shampoo', 'soap', 'paper', 'towel', 'towels', 'detergent', 'cleaner', 'napkin', 'sabun', 'साबुन', 'टूथपेस्ट']
};

export function determineCategory(itemName) {
  const nameLower = itemName.toLowerCase();
  for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    if (keywords.some(kw => nameLower.includes(kw))) {
      return category;
    }
  }
  return 'Other';
}

export class ShoppingListStore {
  constructor() {
    this.list = this.loadFromStorage('shopping_list', []);
    this.history = this.loadFromStorage('shopping_history', []);
    this.listeners = [];
  }

  loadFromStorage(key, defaultValue) {
    try {
      const stored = localStorage.getItem(key);
      return stored ? JSON.parse(stored) : defaultValue;
    } catch (e) {
      console.error(`Failed to load ${key} from localStorage:`, e);
      return defaultValue;
    }
  }

  saveToStorage() {
    try {
      localStorage.setItem('shopping_list', JSON.stringify(this.list));
      localStorage.setItem('shopping_history', JSON.stringify(this.history));
      this.triggerListeners();
    } catch (e) {
      console.error('Failed to save state to localStorage:', e);
    }
  }

  subscribe(listener) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  triggerListeners() {
    this.listeners.forEach(l => l({ list: this.list, history: this.history }));
  }

  // --- List Mutations ---

  addItem(name, quantity = 1, unit = '') {
    if (!name || name.trim() === '') return null;
    
    const cleanName = name.trim();
    // Check if item already exists (and is not checked)
    const existingIndex = this.list.findIndex(
      item => item.name.toLowerCase() === cleanName.toLowerCase() && !item.checked
    );

    let addedItem;
    if (existingIndex > -1) {
      // Increment quantity
      this.list[existingIndex].quantity += quantity;
      if (unit && !this.list[existingIndex].unit) {
        this.list[existingIndex].unit = unit;
      }
      addedItem = this.list[existingIndex];
    } else {
      // Create new item
      addedItem = {
        id: Date.now().toString() + Math.random().toString(36).substring(2, 7),
        name: cleanName,
        quantity: quantity,
        unit: unit,
        category: determineCategory(cleanName),
        checked: false,
        addedAt: new Date().toISOString()
      };
      this.list.push(addedItem);
    }

    this.saveToStorage();
    return { item: addedItem, isNew: existingIndex === -1 };
  }

  removeItem(name) {
    if (!name || name.trim() === '') return false;
    const cleanName = name.trim().toLowerCase();
    
    // Find index
    const index = this.list.findIndex(item => item.name.toLowerCase() === cleanName);
    if (index > -1) {
      const removed = this.list.splice(index, 1)[0];
      this.saveToStorage();
      return removed;
    }
    return false;
  }

  removeItemById(id) {
    const index = this.list.findIndex(item => item.id === id);
    if (index > -1) {
      const removed = this.list.splice(index, 1)[0];
      this.saveToStorage();
      return removed;
    }
    return false;
  }

  toggleItemChecked(id) {
    const item = this.list.find(item => item.id === id);
    if (item) {
      item.checked = !item.checked;
      
      if (item.checked) {
        // Add to history
        this.addToHistory(item.name);
      } else {
        // Remove one occurrence from history if unchecked
        this.removeFromHistory(item.name);
      }
      
      this.saveToStorage();
      return item;
    }
    return null;
  }

  modifyItemQuantity(id, newQty) {
    const item = this.list.find(item => item.id === id);
    if (item && newQty > 0) {
      item.quantity = newQty;
      this.saveToStorage();
      return item;
    }
    return null;
  }

  clearList() {
    this.list = [];
    this.saveToStorage();
    return true;
  }

  // --- History Management ---

  addToHistory(name) {
    const cleanName = name.trim();
    const existing = this.history.find(h => h.name.toLowerCase() === cleanName.toLowerCase());
    
    if (existing) {
      existing.count += 1;
      existing.lastPurchased = new Date().toISOString();
    } else {
      this.history.push({
        name: cleanName,
        count: 1,
        lastPurchased: new Date().toISOString()
      });
    }
  }

  removeFromHistory(name) {
    const cleanName = name.trim().toLowerCase();
    const index = this.history.findIndex(h => h.name.toLowerCase() === cleanName);
    if (index > -1) {
      this.history[index].count -= 1;
      if (this.history[index].count <= 0) {
        this.history.splice(index, 1);
      }
    }
  }

  // --- Search Catalog ---

  searchCatalog(query, priceLimit = null) {
    if (!query) return [];
    const cleanQuery = query.toLowerCase().trim();
    
    return CATALOG.filter(product => {
      const matchesQuery = product.name.toLowerCase().includes(cleanQuery) || 
                           product.brand.toLowerCase().includes(cleanQuery) ||
                           product.category.toLowerCase().includes(cleanQuery);
                           
      const matchesPrice = priceLimit === null || product.price <= priceLimit;
      
      return matchesQuery && matchesPrice;
    });
  }

  // --- Smart Recommendations Engine ---

  getHistoryRecommendations() {
    // Return top 3 items in history that are NOT currently in the active list
    const activeNames = this.list.map(item => item.name.toLowerCase());
    
    return this.history
      .filter(h => !activeNames.includes(h.name.toLowerCase()))
      .sort((a, b) => b.count - a.count)
      .slice(0, 3)
      .map(h => ({
        name: h.name,
        reason: h.count >= 3 ? 'Frequently purchased' : 'Based on past purchase history'
      }));
  }

  getSeasonalRecommendations() {
    const month = new Date().getMonth(); // 0 = Jan, 11 = Dec
    
    // Determine current season
    let season = 'Winter';
    let items = [];
    
    if (month >= 2 && month <= 4) {
      season = 'Spring';
      items = [
        { name: 'Organic Strawberries', price: 2.99, catalogId: 'c10' },
        { name: 'Organic Spinach', price: 3.29, catalogId: 'c11' },
        { name: 'Organic Eggs', price: 3.89, catalogId: 'c7' }
      ];
    } else if (month >= 5 && month <= 7) {
      season = 'Summer';
      items = [
        { name: 'Watermelon', price: 5.49, catalogId: 'c13' },
        { name: 'Avocados', price: 0.99, catalogId: 'c12' },
        { name: 'Spring Water', price: 4.99, catalogId: 'c29' }
      ];
    } else if (month >= 8 && month <= 10) {
      season = 'Autumn';
      items = [
        { name: 'Sweet Potatoes', price: 2.49, catalogId: 'c14' },
        { name: 'Organic Apples', price: 3.99, catalogId: 'c8' },
        { name: 'Whole Wheat Bread', price: 3.89, catalogId: 'c15' }
      ];
    } else {
      season = 'Winter';
      items = [
        { name: 'Hot Cocoa Mix', price: 2.49, catalogId: 'c34' },
        { name: 'Orange Juice', price: 3.99, catalogId: 'c30' },
        { name: 'Organic Milk', price: 4.99, catalogId: 'c1' }
      ];
    }

    return { season, items };
  }

  getSubstitute(itemName) {
    const clean = itemName.toLowerCase().trim();
    
    // Direct matches
    if (SUBSTITUTES[clean]) {
      return SUBSTITUTES[clean];
    }
    
    // Partial word matches
    for (const [key, sub] of Object.entries(SUBSTITUTES)) {
      if (clean.includes(key)) {
        return sub;
      }
    }
    
    return null;
  }
}

export const shoppingStore = new ShoppingListStore();
