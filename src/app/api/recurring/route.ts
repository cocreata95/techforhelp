import { NextResponse } from 'next/server';
import { getRecurring, saveRecurring, deleteRecurring } from '@/lib/db';

export async function GET() {
  try {
    const recurring = getRecurring();
    return NextResponse.json({ success: true, recurring });
  } catch (error) {
    console.error('API Recurring GET error:', error);
    return NextResponse.json({ success: false, error: 'Failed to retrieve recurring commitments' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { id, name, amount, dayOfMonth, type, accountId, isActive } = body;

    if (!name || amount === undefined || dayOfMonth === undefined || !type) {
      return NextResponse.json({ success: false, error: 'Missing required recurring fields' }, { status: 400 });
    }

    const saved = saveRecurring({
      id,
      name,
      amount: parseFloat(amount),
      dayOfMonth: parseInt(dayOfMonth),
      type,
      accountId: accountId || undefined,
      isActive: isActive !== false
    });

    return NextResponse.json({ success: true, recurring: saved });
  } catch (error) {
    console.error('API Recurring POST error:', error);
    return NextResponse.json({ success: false, error: 'Failed to save recurring commitment' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ success: false, error: 'Missing recurring commitment ID' }, { status: 400 });
    }

    const deleted = deleteRecurring(id);
    if (deleted) {
      return NextResponse.json({ success: true });
    } else {
      return NextResponse.json({ success: false, error: 'Recurring commitment not found' }, { status: 404 });
    }
  } catch (error) {
    console.error('API Recurring DELETE error:', error);
    return NextResponse.json({ success: false, error: 'Failed to delete recurring commitment' }, { status: 500 });
  }
}
