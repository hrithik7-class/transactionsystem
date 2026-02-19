// app/api/admin/wallet/credit/route.ts
// POST /api/admin/wallet/credit
// Admin endpoint to credit a client's wallet

import { NextRequest, NextResponse } from 'next/server';
import { creditWallet } from '@/lib/wallet';

export async function POST(req: NextRequest) {
  try {
    const { client_id, amount } = await req.json();

    // Validate required fields
    if (!client_id || typeof amount !== 'number') {
      return NextResponse.json(
        { error: 'Invalid body: client_id and amount are required' },
        { status: 400 }
      );
    }

    // Validate amount
    if (amount <= 0) {
      return NextResponse.json(
        { error: 'Amount must be greater than 0' },
        { status: 400 }
      );
    }

    const wallet = await creditWallet(client_id, amount);

    return NextResponse.json({
      client_id,
      balance: wallet.balance,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Server error';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
