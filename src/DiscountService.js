const MEMBER_DISCOUNT_RATES = Object.freeze({
  platinum: 0.2,
  gold: 0.15,
  silver: 0.1,
});

const PROMO_RULES = Object.freeze({
  HEMAT10: Object.freeze({ minSubtotal: 50000, rate: 0.1 }),
  HEMAT20: Object.freeze({ minSubtotal: 150000, rate: 0.2 }),
});

/**
 * Menyediakan perhitungan diskon member dan evaluasi kode promo.
 */
class DiscountService {
  /**
   * Menghitung nominal diskon berdasarkan tier keanggotaan.
   * @param {number} subtotal - Total belanja sebelum diskon (tidak boleh negatif).
   * @param {string} tier - Tier member ('platinum', 'gold', atau 'silver').
   * @returns {number} Nominal diskon yang telah dibulatkan.
   * @throws {Error} Jika subtotal bernilai negatif atau bukan angka valid.
   */
  calculateMemberDiscount(subtotal, tier) {
    if (typeof subtotal !== 'number' || Number.isNaN(subtotal) || subtotal < 0) {
      throw new Error('Subtotal cannot be negative');
    }

    const normalizedTier = typeof tier === 'string' ? tier.trim().toLowerCase() : '';
    const rate = MEMBER_DISCOUNT_RATES[normalizedTier] || 0;
    return Math.round(subtotal * rate);
  }

  /**
   * Mengevaluasi kode promo dan mengembalikan rasio diskon yang berlaku.
   * @param {string} code - Kode promo yang dimasukkan pengguna.
   * @param {number} subtotal - Total belanja untuk memeriksa syarat minimum.
   * @returns {number} Rasio diskon (mis. 0.1 untuk 10%), atau 0 jika tidak berlaku.
   * @throws {Error} Jika kode promo kosong atau bukan string.
   */
  validatePromoCode(code, subtotal) {
    if (typeof code !== 'string' || code.trim() === '') {
      throw new Error('Promo code is required');
    }
    if (typeof subtotal !== 'number' || Number.isNaN(subtotal) || subtotal < 0) {
      return 0;
    }

    const normalizedCode = code.trim().toUpperCase();
    const promoRule = PROMO_RULES[normalizedCode];
    if (!promoRule || subtotal < promoRule.minSubtotal) {
      return 0;
    }

    return promoRule.rate;
  }
}

module.exports = DiscountService;
  