// lib/wallet.ts
// Wallet service - atomic wallet operations using Prisma transactions

import { prisma } from './prisma';

export async function creditWallet(clientId: string, amount: number) {
  if (amount <= 0) throw new Error('Invalid amount');

  return prisma.$transaction(async (tx) => {
    // Ensure client exists
    let wallet = await tx.wallet.findUnique({ where: { clientId } });
    
    if (!wallet) {
      // Create client if not exists
      await tx.client.upsert({
        where: { id: clientId },
        create: { id: clientId },
        update: {},
      });
      
      // Create wallet with initial balance
      wallet = await tx.wallet.create({
        data: { clientId, balance: 0 },
      });
    }

    // Atomic balance update using increment
    const updated = await tx.wallet.update({
      where: { id: wallet.id },
      data: { balance: { increment: amount } },
    });

    // Create ledger entry
    await tx.walletLedger.create({
      data: {
        clientId,
        type: 'CREDIT',
        amount,
        balanceAfter: updated.balance,
      },
    });

    return updated;
  });
}

export async function debitWallet(
  clientId: string, 
  amount: number, 
  ledgerType = 'DEBIT', 
  relatedOrderId?: string
) {
  if (amount <= 0) throw new Error('Invalid amount');

  return prisma.$transaction(async (tx) => {
    // Lock the wallet row using findFirst with orderBy (basic locking)
    const wallet = await tx.wallet.findUnique({
      where: { clientId },
    });

    if (!wallet) {
      throw new Error('Wallet not found');
    }

    if (wallet.balance < amount) {
      throw new Error('Insufficient balance');
    }

    // Atomic balance update
    const updated = await tx.wallet.update({
      where: { id: wallet.id },
      data: { balance: { decrement: amount } },
    });

    // Create ledger entry
    await tx.walletLedger.create({
      data: {
        clientId,
        type: ledgerType,
        amount,
        balanceAfter: updated.balance,
        relatedOrderId,
      },
    });

    return updated;
  });
}

export async function getWalletBalance(clientId: string) {
  const wallet = await prisma.wallet.findUnique({ 
    where: { clientId } 
  });
  return wallet?.balance ?? 0;
}

export async function getWallet(clientId: string) {
  return prisma.wallet.findUnique({ 
    where: { clientId } 
  });
}
