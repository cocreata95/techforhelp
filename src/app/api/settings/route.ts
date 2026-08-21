import { NextResponse } from 'next/server';
import { getSettings, saveSettings } from '@/lib/db';

export async function GET() {
  try {
    const settings = getSettings();
    return NextResponse.json({ success: true, settings });
  } catch (error) {
    console.error('API Settings GET error:', error);
    return NextResponse.json({ success: false, error: 'Failed to retrieve settings' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
        const { monthlyIncome, fixedExpenses, ollamaUrl, ollamaModel, currency, onboarded } = body;
    
    if (monthlyIncome === undefined || fixedExpenses === undefined || !ollamaUrl || !ollamaModel || !currency) {
      return NextResponse.json({ success: false, error: 'Missing required settings fields' }, { status: 400 });
    }
    
    const current = getSettings();
    const saved = saveSettings({
      monthlyIncome: parseFloat(monthlyIncome),
      fixedExpenses: parseFloat(fixedExpenses),
      ollamaUrl,
      ollamaModel,
      currency,
      onboarded: onboarded !== undefined ? !!onboarded : current.onboarded,
    });
    
    return NextResponse.json({ success: true, settings: saved });
  } catch (error) {
    console.error('API Settings POST error:', error);
    return NextResponse.json({ success: false, error: 'Failed to save settings' }, { status: 500 });
  }
}
