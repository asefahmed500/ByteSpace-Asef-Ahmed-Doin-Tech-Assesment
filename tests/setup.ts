/**
 * Tests run against a separate database on the same local MongoDB server.
 * Override with TEST_MONGODB_URI if needed.
 */
process.env.MONGODB_URI =
  process.env.TEST_MONGODB_URI ?? "mongodb://127.0.0.1:27017/bytespace_test";
process.env.PAYMENTS_MODE = "demo";
