// app/api/wallet/balance/route.ts
// GET /api/wallet/balance
// Client endpoint to get wallet balance

import { NextRequest, NextResponse } from 'next/server';
import { getWalletBalance } from '@/lib/wallet';

export async function GET(req: NextRequest) {
  try {
    // Get client ID from header
    const clientId = req.headers.get('client-id');
    
    if (!clientId) {
      return NextResponse.json(
        { error: 'Missing client-id header' },
        { status: 400 }
      );
    }

    const balance = await getWalletBalance(clientId);

    return NextResponse.json({
      client_id: clientId,
      balance,
    });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: 'Server error' },
      { status: 500 }
    );
  }
}
