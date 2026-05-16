jest.mock('./paymentService');
jest.mock('./emailService');

const { placeOrder } = require('./orderService');
const { charge } = require('./paymentService');
const { sendOrderConfirmation } = require('./emailService');
beforeEach(() => jest.clearAllMocks());

describe('placeOrder', () => {

  // Test 1
  test('valid order returns orderId and transactionId', async () => {
    // Tell the mock what to return when charge() is called
    charge.mockResolvedValue({ success: true, transactionId: 'txn_123' });
    sendOrderConfirmation.mockResolvedValue({ sent: true });
    const result = await placeOrder('user1', 'user@test.com', 100);
    expect(result).toHaveProperty('orderId');
    expect(result).toHaveProperty('transactionId', 'txn_123');
  });

  // Test 2
  test('sendOrderConfirmation is called with correct email and transactionId', async () => {
    charge.mockResolvedValue({ success: true, transactionId: 'txn_123' });
    sendOrderConfirmation.mockResolvedValue({ sent: true });
    await placeOrder('user1', 'user@test.com', 100);
    expect(sendOrderConfirmation).toHaveBeenCalledWith('user@test.com', 'txn_123');
  });

  // Test 3
  test('amount of 0 throws Invalid amount and never calls charge', async () => {
    await expect(placeOrder('user1', 'user@test.com', 0))
      .rejects.toThrow('Invalid amount');
    expect(charge).not.toHaveBeenCalled();
  });

  // Test 4
  test('charge failure throws Payment failed and never calls sendOrderConfirmation', async () => {
    charge.mockResolvedValue({ success: false });
    await expect(placeOrder('user1', 'user@test.com', 100))
      .rejects.toThrow('Payment failed');
    expect(sendOrderConfirmation).not.toHaveBeenCalled();
  });

});