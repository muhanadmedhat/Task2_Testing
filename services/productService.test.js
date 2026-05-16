const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose = require('mongoose');
const Product = require('../models/Product');
const { createProduct, getAvailableProducts, discontinue } = require('./productService');

let mongoServer;
beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  await mongoose.connect(uri);
});

afterEach(async () => {
  await Product.deleteMany({});
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

describe('productService', () => {

  // Test 1
  test('createProduct creates a product with correct fields', async () => {
    const product = await createProduct({
      name: 'Laptop',
      slug: 'laptop',
      price: 999,
    });

    expect(product.name).toBe('Laptop');
    expect(product.slug).toBe('laptop');
    expect(product.inStock).toBe(true);
  });

  // Test 2
  test('createProduct throws if slug already exists', async () => {
    await createProduct({ name: 'Laptop', slug: 'laptop', price: 999 });

    await expect(
      createProduct({ name: 'Laptop v2', slug: 'laptop', price: 899 })
    ).rejects.toThrow('Slug already in use');
  });

  // Test 3
  test('createProduct rejects a negative price', async () => {
    await expect(
      createProduct({ name: 'Cheap', slug: 'cheap', price: -5 })
    ).rejects.toThrow('min');

  });

  test('getAvailableProducts returns only in-stock products', async () => {
    await createProduct({ name: 'Laptop', slug: 'laptop', price: 999 });
    await Product.create({ name: 'Old Phone', slug: 'old-phone', price: 50, inStock: false });
    const available = await getAvailableProducts();
    expect(available).toHaveLength(1);
    expect(available[0].slug).toBe('laptop');
  });

});