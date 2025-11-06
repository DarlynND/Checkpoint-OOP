// Product class: stores id, name, price
class Product {
  constructor(id, name, price) {
    if (typeof price !== 'number' || price < 0) throw new Error('Price must be a non-negative number');
    this.id = id;
    this.name = name;
    this.price = price;
  }
}

// ShoppingCartItem class: stores product + quantity and computes total price
class ShoppingCartItem {
  constructor(product, quantity = 1) {
    if (!(product instanceof Product)) throw new Error('product must be an instance of Product');
    if (!Number.isInteger(quantity) || quantity <= 0) throw new Error('quantity must be a positive integer');
    this.product = product;
    this.quantity = quantity;
  }

  // returns total price for this item (price * quantity)
  totalPrice() {
    // Use rounding to 2 decimals for money safety
    return Math.round((this.product.price * this.quantity + Number.EPSILON) * 100) / 100;
  }
}

// ShoppingCart class: holds ShoppingCartItem instances and has add/remove/display methods
class ShoppingCart {
  constructor() {
    /** @type {ShoppingCartItem[]} */
    this.items = [];
  }

  // Find index of an item by product id, or -1 if not present
  _findIndexByProductId(productId) {
    return this.items.findIndex(item => item.product.id === productId);
  }

  // Get total number of items (sum of quantities)
  getTotalItems() {
    return this.items.reduce((sum, item) => sum + item.quantity, 0);
  }

  // Get number of distinct product lines
  getDistinctItemsCount() {
    return this.items.length;
  }

  // Get total price of the cart
  getTotalPrice() {
    const total = this.items.reduce((sum, item) => sum + item.totalPrice(), 0);
    return Math.round((total + Number.EPSILON) * 100) / 100;
  }

  // Add items: if product already exists, increment its quantity; otherwise push new ShoppingCartItem
  addItem(product, quantity = 1) {
    if (!(product instanceof Product)) throw new Error('product must be a Product');
    if (!Number.isInteger(quantity) || quantity <= 0) throw new Error('quantity must be a positive integer');

    const idx = this._findIndexByProductId(product.id);
    if (idx >= 0) {
      // increment existing quantity
      this.items[idx].quantity += quantity;
    } else {
      this.items.push(new ShoppingCartItem(product, quantity));
    }
  }

  // Remove an item entirely by product id (returns true if removed, false if not found)
  removeItem(productId) {
    const idx = this._findIndexByProductId(productId);
    if (idx >= 0) {
      this.items.splice(idx, 1);
      return true;
    }
    return false;
  }

  // Decrease quantity of an item by amount; if resulting qty <= 0, remove the item
  decreaseItemQuantity(productId, amount = 1) {
    if (!Number.isInteger(amount) || amount <= 0) throw new Error('amount must be a positive integer');
    const idx = this._findIndexByProductId(productId);
    if (idx === -1) return false;
    const item = this.items[idx];
    item.quantity -= amount;
    if (item.quantity <= 0) this.items.splice(idx, 1);
    return true;
  }

  // Display cart items: returns array of simple objects + also logs a table to console for quick visual
  displayCart() {
    if (this.items.length === 0) {
      console.log('Cart is empty.');
      return [];
    }

    const result = this.items.map(item => ({
      productId: item.product.id,
      name: item.product.name,
      unitPrice: item.product.price,
      quantity: item.quantity,
      lineTotal: item.totalPrice()
    }));

    // Nicely show in console
    console.table(result);
    console.log(`Total items (quantity): ${this.getTotalItems()}`);
    console.log(`Distinct products: ${this.getDistinctItemsCount()}`);
    console.log(`Cart total price: ${this.getTotalPrice().toFixed(2)}`);

    return result;
  }

  // Clear cart
  clear() {
    this.items = [];
  }
}

/* -------------------------
   Demo / Test (usage)
   ------------------------- */
(function demo() {
  // Create some products
  const p1 = new Product(1, 'Notebook', 2.5);
  const p2 = new Product(2, 'Pen', 1.2);
  const p3 = new Product(3, 'Water Bottle', 7.99);

  // Create a shopping cart
  const cart = new ShoppingCart();

  // Add items to the cart
  cart.addItem(p1, 3); // 3 notebooks
  cart.addItem(p2, 5); // 5 pens
  cart.addItem(p3, 1); // 1 bottle

  // Add more of an existing product (should increment quantity)
  cart.addItem(p1, 2); // now 5 notebooks total

  // Display the cart
  cart.displayCart();
  // Example console output (table) and totals printed

  // Remove an item (by product id)
  console.log('Removing product with id = 2 (Pen)...');
  const removed = cart.removeItem(2);
  console.log('Removed?', removed);

  // Display again to confirm
  cart.displayCart();

  // Decrease quantity example
  console.log('Decrease quantity of product id = 1 by 3');
  cart.decreaseItemQuantity(1, 3); // notebooks go from 5 -> 2
  cart.displayCart();

  // Clear cart at the end
  cart.clear();
  cart.displayCart(); // shows empty
})();
