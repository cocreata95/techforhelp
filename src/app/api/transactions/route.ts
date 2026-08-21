import { NextResponse } from 'next/server';
import { getTransactions, addTransaction, addTransactions, deleteTransaction } from '@/lib/db';
import { parseCSV } from '@/lib/csvParser';

export async function GET() {
  try {
    const transactions = getTransactions();
    return NextResponse.json({ success: true, transactions });
  } catch (error) {
    console.error('API Transactions GET error:', error);
    return NextResponse.json({ success: false, error: 'Failed to retrieve transactions' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    // Check if importing via CSV text
    if (body.csvText && typeof body.csvText === 'string') {
      const parsedTransactions = parseCSV(body.csvText);
      if (parsedTransactions.length === 0) {
        return NextResponse.json({ success: false, error: 'No valid transactions found in CSV data' }, { status: 400 });
      }
      const stampedTransactions = parsedTransactions.map(tx => ({
        ...tx,
        accountId: body.accountId || undefined,
      }));
      const added = addTransactions(stampedTransactions);
      return NextResponse.json({ success: true, count: added.length, transactions: added });
    }
    
    // Otherwise, single transaction addition
    const { date, title, category, amount, type, accountId } = body;
    
    if (!date || !title || !category || amount === undefined || !type) {
      return NextResponse.json({ success: false, error: 'Missing required transaction fields' }, { status: 400 });
    }
    
    if (type !== 'income' && type !== 'expense') {
      return NextResponse.json({ success: false, error: 'Invalid transaction type' }, { status: 400 });
    }
    
    const added = addTransaction({
      date,
      title,
      category,
      amount: parseFloat(amount),
      type,
      accountId: accountId || undefined,
    });
    
    return NextResponse.json({ success: true, transaction: added });
  } catch (error) {
    console.error('API Transactions POST error:', error);
    return NextResponse.json({ success: false, error: 'Failed to process request' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json({ success: false, error: 'Missing transaction ID' }, { status: 400 });
    }
    
    const deleted = deleteTransaction(id);
    if (deleted) {
      return NextResponse.json({ success: true });
    } else {
      return NextResponse.json({ success: false, error: 'Transaction not found' }, { status: 404 });
    }
  } catch (error) {
    console.error('API Transactions DELETE error:', error);
    return NextResponse.json({ success: false, error: 'Failed to delete transaction' }, { status: 500 });
  }
}
