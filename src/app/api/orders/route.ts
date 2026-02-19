// app/api/orders/route.ts
// POST /api/orders
// Client endpoint to create an order

import { NextRequest, NextResponse } from 'next/server';
import { createOrder } from '@/lib/orders';

export async function POST(req: NextRequest) {
  try {
    // Get client ID from header
    const clientId = req.headers.get('client-id');
    
    if (!clientId) {
      return NextResponse.json(
        { error: 'Missing client-id header' },
        { status: 400 }
      );
    }

    const { amount } = await req.json();

    // Validate amount
    if (typeof amount !== 'number' || amount <= 0) {
      return NextResponse.json(
        { error: 'Invalid amount: must be a positive number' },
        { status: 400 }
      );
    }

    const order = await createOrder(clientId, amount);

    return NextResponse.json({
      id: order.id,
      client_id: order.clientId,
      amount: order.amount,
      status: order.status,
      fulfillment_id: order.fulfillmentId,
      created_at: order.createdAt.toISOString(),
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Server error';
    const status = message === 'Insufficient balance' ? 400 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
