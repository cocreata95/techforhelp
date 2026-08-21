import { NextResponse } from 'next/server';
import { getGoals, saveGoal, deleteGoal } from '@/lib/db';

export async function GET() {
  try {
    const goals = getGoals();
    return NextResponse.json({ success: true, goals });
  } catch (error) {
    console.error('API Goals GET error:', error);
    return NextResponse.json({ success: false, error: 'Failed to retrieve goals' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { id, name, targetAmount, currentAmount, targetDate, priority } = body;
    
    if (!name || targetAmount === undefined || !targetDate || priority === undefined) {
      return NextResponse.json({ success: false, error: 'Missing required goal fields' }, { status: 400 });
    }
    
    const saved = saveGoal({
      id,
      name,
      targetAmount: parseFloat(targetAmount),
      currentAmount: parseFloat(currentAmount || 0),
      targetDate,
      priority: parseInt(priority, 10) as 1 | 2 | 3,
    });
    
    return NextResponse.json({ success: true, goal: saved });
  } catch (error) {
    console.error('API Goals POST error:', error);
    return NextResponse.json({ success: false, error: 'Failed to save goal' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json({ success: false, error: 'Missing goal ID' }, { status: 400 });
    }
    
    const deleted = deleteGoal(id);
    if (deleted) {
      return NextResponse.json({ success: true });
    } else {
      return NextResponse.json({ success: false, error: 'Goal not found' }, { status: 404 });
    }
  } catch (error) {
    console.error('API Goals DELETE error:', error);
    return NextResponse.json({ success: false, error: 'Failed to delete goal' }, { status: 500 });
  }
}
