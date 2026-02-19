// lib/orders.ts
// Order service - atomic order creation with fulfillment API

import { prisma } from './prisma';

const FULFILLMENT_API_URL = 'https://jsonplaceholder.typicode.com/posts';

export async function createOrder(clientId: string, amount: number) {
  if (amount <= 0) throw new Error('Invalid amount');

  // Step 1: Atomically deduct wallet and create order
  const order = await prisma.$transaction(async (tx) => {
    const wallet = await tx.wallet.findUnique({ where: { clientId } });
    
    if (!wallet || wallet.balance < amount) {
      throw new Error('Insufficient balance');
    }

    const newBalance = wallet.balance - amount;

    // Deduct from wallet
    await tx.wallet.update({
      where: { id: wallet.id },
      data: { balance: newBalance },
    });

    // Create order in PENDING status
    const newOrder = await tx.order.create({
      data: {
        clientId,
        amount,
        status: 'PENDING',
      },
    });

    // Create ledger entry
    await tx.walletLedger.create({
      data: {
        clientId,
        type: 'ORDER_DEBIT',
        amount,
        balanceAfter: newBalance,
        relatedOrderId: newOrder.id,
      },
    });

    return newOrder;
  });

  // Step 2: Call fulfillment API (outside transaction)
  try {
    const response = await fetch(FULFILLMENT_API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: clientId,
        title: order.id,
      }),
    });

    if (!response.ok) {
      throw new Error('Fulfillment API failed');
    }

    const data = await response.json();
    const fulfillmentId = String(data.id);

    // Update order with fulfillment ID and success status
    const updatedOrder = await prisma.order.update({
      where: { id: order.id },
      data: {
        status: 'SUCCESS',
        fulfillmentId,
      },
    });

    return updatedOrder;
  } catch (error) {
    // Mark order as FAILED but keep wallet deduction
    // (or you could add refund logic here)
    const failedOrder = await prisma.order.update({
      where: { id: order.id },
      data: {
        status: 'FAILED',
      },
    });

    return failedOrder;
  }
}

export async function getOrder(clientId: string, orderId: string) {
  const order = await prisma.order.findFirst({
    where: {
      id: orderId,
      clientId,
    },
  });

  if (!order) {
    throw new Error('Order not found');
  }

  return order;
}

export async function getOrdersByClient(clientId: string) {
  return prisma.order.findMany({
    where: { clientId },
    orderBy: { createdAt: 'desc' },
  });
}
