const DEFAULT_QUANTITY = 1;
const MIN_RATE = 0;
const MAX_RATE = 1;

/**
 * Mengelola daftar item belanja beserta perhitungan subtotal dan total akhir.
 */
class ShoppingCart {
  constructor() {
    this.items = [];
  }

  /**
   * Menambahkan item ke keranjang atau menambah kuantitas jika item sudah ada.
   * @param {{name: string, price: number, quantity?: number}} item - Data item belanja.
   * @throws {Error} Jika item tidak lengkap, harga negatif, atau kuantitas tidak valid.
   */
  addItem(item) {
    if (
      !item ||
      typeof item.name !== 'string' ||
      item.name.trim() === '' ||
      typeof item.price !== 'number' ||
      Number.isNaN(item.price)
    ) {
      throw new Error('Invalid item');
    }
    if (item.price < 0) {
      throw new Error('Price cannot be negative');
    }

    const quantity =
      item.quantity === undefined ? DEFAULT_QUANTITY : item.quantity;
    if (
      typeof quantity !== 'number' ||
      !Number.isInteger(quantity) ||
      quantity <= 0
    ) {
      throw new Error('Invalid quantity');
    }

    const existingItem = this.items.find(
      (cartItem) => cartItem.name === item.name
    );
    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      this.items.push({ ...item, quantity });
    }
  }

  /**
   * Menghapus item dari keranjang berdasarkan nama.
   * @param {string} name - Nama item yang ingin dihapus.
   * @throws {Error} Jika item tidak ditemukan di keranjang.
   */
  removeItem(name) {
    const index = this.items.findIndex((cartItem) => cartItem.name === name);
    if (index === -1) {
      throw new Error('Item not found');
    }
    this.items.splice(index, 1);
  }

  /**
   * Menghitung subtotal seluruh item sebelum diskon dan pajak.
   * @returns {number} Subtotal keranjang.
   */
  calculateSubtotal() {
    return this.items.reduce(
      (sum, cartItem) => sum + cartItem.price * cartItem.quantity,
      0
    );
  }

  /**
   * Menghitung total akhir setelah diskon dan pajak.
   * @param {number} [discountRate=0] - Rasio diskon (0 hingga 1).
   * @param {number} [taxRate=0] - Rasio pajak (0 hingga 1).
   * @returns {number} Total akhir yang telah dibulatkan.
   * @throws {Error} Jika rasio diskon atau pajak berada di luar rentang 0–1.
   */
  calculateTotal(discountRate = 0, taxRate = 0) {
    if (
      typeof discountRate !== 'number' ||
      Number.isNaN(discountRate) ||
      discountRate < MIN_RATE ||
      discountRate > MAX_RATE
    ) {
      throw new Error('Invalid discount rate');
    }
    if (
      typeof taxRate !== 'number' ||
      Number.isNaN(taxRate) ||
      taxRate < MIN_RATE ||
      taxRate > MAX_RATE
    ) {
      throw new Error('Invalid tax rate');
    }

    const subtotal = this.calculateSubtotal();
    const afterDiscount = subtotal * (1 - discountRate);
    return Math.round(afterDiscount * (1 + taxRate));
  }

  /**
   * Menghitung total kuantitas seluruh item di keranjang.
   * @returns {number} Jumlah total unit item.
   */
  getItemCount() {
    return this.items.reduce((sum, cartItem) => sum + cartItem.quantity, 0);
  }

  /**
   * Mengosongkan seluruh item dari keranjang.
   */
  clear() {
    this.items = [];
  }
}

module.exports = ShoppingCart;
