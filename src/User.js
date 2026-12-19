const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_AGE = 0;
const MAX_AGE = 150;

/**
 * Merepresentasikan data pengguna dengan validasi dasar atribut identitas.
 */
class User {
  /**
   * Membuat instance User baru.
   * @param {string} name - Nama lengkap pengguna (tidak boleh kosong).
   * @param {string} email - Alamat email valid pengguna.
   * @param {number} [age] - Usia pengguna dalam rentang 0 hingga 150 tahun.
   * @throws {Error} Jika nama, email, atau usia tidak memenuhi validasi.
   */
  constructor(name, email, age) {
    if (typeof name !== 'string' || name.trim() === '') {
      throw new Error('Name required');
    }
    if (typeof email !== 'string' || !EMAIL_REGEX.test(email)) {
      throw new Error('Invalid email');
    }
    if (
      age !== undefined &&
      (typeof age !== 'number' ||
        Number.isNaN(age) ||
        age < MIN_AGE ||
        age > MAX_AGE)
    ) {
      throw new Error('Invalid age');
    }

    this.name = name;
    this.email = email;
    this.age = age;
  }

  /**
   * Mengambil nama pengguna.
   * @returns {string} Nama pengguna.
   */
  getName() {
    return this.name;
  }

  /**
   * Mengambil alamat email pengguna.
   * @returns {string} Alamat email pengguna.
   */
  getEmail() {
    return this.email;
  }

  /**
   * Mengambil usia pengguna.
   * @returns {number|undefined} Usia pengguna.
   */
  getAge() {
    return this.age;
  }
}

module.exports = User;
