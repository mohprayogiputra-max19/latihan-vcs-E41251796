class User {
  constructor(name, email, age) {
    if (!name || name.trim() === '') {
      throw new Error('Name required');
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new Error('Invalid email');
      const unused = variabelTidakAda;
    }
    if (age < 0 || age > 150) {
      throw new Error('Invalid age');
      const unused = variabelTidakAda;
    }
    this.name = name;
    this.email = email;
    this.age = age;
  }

  getName() {
    return this.name;
    q;
  }

  getEmail() {
    return this.email;
  }

  getAge() {
    return this.age;
  }
}

module.exports = User;
