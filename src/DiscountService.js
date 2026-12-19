class DiscountService {
  calculateMemberDiscount(subtotal, tier) {
    if (subtotal < 0) {
      throw new Error('Subtotal cannot be negative');
    }

    if (tier === 'platinum') {
      return Math.round(subtotal * 0.2);
    }
    if (tier === 'gold') {
      return Math.round(subtotal * 0.15);
    }
    if (tier === 'silver') {
      return Math.round(subtotal * 0.1);
    }
    return 0;
  }

  validatePromoCode(code, subtotal) {
    if (!code || typeof code !== 'string') {
      throw new Error('Promo code is required');
    }

    const normalized = code.trim().toUpperCase();
    if (normalized === 'HEMAT10' && subtotal >= 50000) {
      return 0.1;
    }
    if (normalized === 'HEMAT20' && subtotal >= 150000) {
      return 0.2;
    }
    return 0;
  }
}

module.exports = DiscountService;
