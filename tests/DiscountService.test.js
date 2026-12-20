const DiscountService = require('../src/DiscountService');

describe('DiscountService', () => {
  let service;

  beforeEach(() => {
    service = new DiscountService();
  });

  describe('calculateMemberDiscount', () => {
    test('should throw error when subtotal is negative', () => {
      // Arrange
      const subtotal = -1000;

      // Act & Assert
      expect(() => service.calculateMemberDiscount(subtotal, 'gold')).toThrow(
        'Subtotal cannot be negative'
      );
    });

    test('should return 20 percent discount when tier is platinum', () => {
      // Arrange
      const subtotal = 100000;

      // Act
      const discount = service.calculateMemberDiscount(subtotal, 'platinum');

      // Assert
      expect(discount).toBe(20000);
    });

    test('should return 15 percent discount when tier is gold', () => {
      // Arrange
      const subtotal = 100000;

      // Act
      const discount = service.calculateMemberDiscount(subtotal, 'gold');

      // Assert
      expect(discount).toBe(15000);
    });

    test('should return 10 percent discount when tier is silver', () => {
      // Arrange
      const subtotal = 100000;

      // Act
      const discount = service.calculateMemberDiscount(subtotal, 'silver');

      // Assert
      expect(discount).toBe(10000);
    });

    test('should return 0 when tier is unrecognized', () => {
      // Arrange
      const subtotal = 100000;

      // Act
      const discount = service.calculateMemberDiscount(subtotal, 'bronze');

      // Assert
      expect(discount).toBe(0);
    });
  });

  describe('validatePromoCode', () => {
    test('should throw error when promo code is empty', () => {
      expect(() => service.validatePromoCode('', 50000)).toThrow(
        'Promo code is required'
      );
    });

    test('should throw error when promo code is not a string', () => {
      expect(() => service.validatePromoCode(123, 50000)).toThrow(
        'Promo code is required'
      );
    });

    test('should return 0.1 when HEMAT10 is valid and subtotal meets minimum', () => {
      // Arrange
      const code = '  hemat10  ';

      // Act
      const rate = service.validatePromoCode(code, 50000);

      // Assert
      expect(rate).toBe(0.1);
    });

    test('should return 0 when HEMAT10 subtotal is below minimum', () => {
      const rate = service.validatePromoCode('HEMAT10', 40000);

      expect(rate).toBe(0);
    });

    test('should return 0.2 when HEMAT20 is valid and subtotal meets minimum', () => {
      const rate = service.validatePromoCode('HEMAT20', 150000);

      expect(rate).toBe(0.2);
    });

    test('should return 0 when HEMAT20 subtotal is below minimum', () => {
      const rate = service.validatePromoCode('HEMAT20', 100000);

      expect(rate).toBe(0);
    });

    test('should return 0 when promo code is unknown', () => {
      const rate = service.validatePromoCode('INVALID', 200000);

      expect(rate).toBe(0);
    });
  });
});
