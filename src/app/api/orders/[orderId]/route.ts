// app/api/orders/[orderId]/route.ts
// GET /api/orders/:order_id
// Client endpoint to get order details

import { NextRequest, NextResponse } from 'next/server';
import { getOrder } from '@/lib/orders';

interface RouteParams {
  params: Promise<{
    orderId: string;
  }>;
}

export async function GET(req: NextRequest, { params }: RouteParams) {
  try {
    // Get client ID from header
    const clientId = req.headers.get('client-id');
    
    if (!clientId) {
      return NextResponse.json(
        { error: 'Missing client-id header' },
        { status: 400 }
      );
    }

    const { orderId } = await params;

    const order = await getOrder(clientId, orderId);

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
    const status = message === 'Order not found' ? 404 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
