import { NextResponse } from 'next/server';
import { getAccounts, saveAccount, deleteAccount, Account } from '@/lib/db';

export async function GET() {
  try {
    const accounts = getAccounts();
    return NextResponse.json({ success: true, accounts });
  } catch (error) {
    console.error('API Accounts GET error:', error);
    return NextResponse.json({ success: false, error: 'Failed to retrieve accounts' }, { status: 500 });
  }
}

function parseAccountsCSV(csvText: string): Omit<Account, 'id'>[] {
  const lines = csvText.split('\n');
  const accounts: Omit<Account, 'id'>[] = [];
  
  let startIndex = 0;
  if (lines[0] && (lines[0].toLowerCase().includes('name') || lines[0].toLowerCase().includes('type'))) {
    startIndex = 1;
  }
  
  for (let i = startIndex; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    
    const parts = line.split(',').map(p => p.replace(/^"|"$/g, '').trim());
    if (parts.length < 4) continue;
    
    const [name, institution, rawType, rawBalance, username, password] = parts;
    
    let type: 'checking' | 'savings' | 'credit_card' | 'stock' | 'dmat' | 'gold' | 'fd' | 'epf_ppf' = 'checking';
    const typeLower = rawType.toLowerCase();
    if (typeLower.includes('savings')) type = 'savings';
    else if (typeLower.includes('credit') || typeLower.includes('card') || typeLower.includes('liability')) type = 'credit_card';
    else if (typeLower.includes('stock')) type = 'stock';
    else if (typeLower.includes('dmat') || typeLower.includes('investment') || typeLower.includes('mutual')) type = 'dmat';
    else if (typeLower.includes('gold')) type = 'gold';
    else if (typeLower.includes('fd') || typeLower.includes('deposit')) type = 'fd';
    else if (typeLower.includes('epf') || typeLower.includes('ppf')) type = 'epf_ppf';
    
    const balance = parseFloat(rawBalance.replace(/[^0-9.-]/g, '')) || 0;
    
    accounts.push({
      name,
      institution: institution || 'Local',
      type,
      currentBalance: balance,
      username: username || undefined,
      password: password || undefined,
    });
  }
  
  return accounts;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    // Check if importing via CSV text
    if (body.csvText && typeof body.csvText === 'string') {
      const parsedAccounts = parseAccountsCSV(body.csvText);
      if (parsedAccounts.length === 0) {
        return NextResponse.json({ success: false, error: 'No valid accounts found in CSV data' }, { status: 400 });
      }
      
      const added: Account[] = [];
      for (const acc of parsedAccounts) {
        const saved = saveAccount(acc);
        added.push(saved);
      }
      
      return NextResponse.json({ success: true, count: added.length, accounts: added });
    }
    
    // Otherwise, single account addition
    const { id, name, institution, type, currentBalance, username, password } = body;
    
    if (!name || !institution || !type || currentBalance === undefined) {
      return NextResponse.json({ success: false, error: 'Missing required account fields' }, { status: 400 });
    }
    
    if (type !== 'checking' && type !== 'savings' && type !== 'credit_card' && type !== 'stock' && type !== 'dmat' && type !== 'gold' && type !== 'fd' && type !== 'epf_ppf') {
      return NextResponse.json({ success: false, error: 'Invalid account type' }, { status: 400 });
    }
    
    const saved = saveAccount({
      id,
      name,
      institution,
      type,
      currentBalance: parseFloat(currentBalance),
      username: username || undefined,
      password: password || undefined,
    });
    
    return NextResponse.json({ success: true, account: saved });
  } catch (error) {
    console.error('API Accounts POST error:', error);
    return NextResponse.json({ success: false, error: 'Failed to save account' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json({ success: false, error: 'Missing account ID' }, { status: 400 });
    }
    
    const deleted = deleteAccount(id);
    if (deleted) {
      return NextResponse.json({ success: true });
    } else {
      return NextResponse.json({ success: false, error: 'Account not found' }, { status: 404 });
    }
  } catch (error) {
    console.error('API Accounts DELETE error:', error);
    return NextResponse.json({ success: false, error: 'Failed to delete account' }, { status: 500 });
  }
}
