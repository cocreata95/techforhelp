import { Transaction } from './db';

// Simple CSV row parser that handles double quotes
function parseCSVRow(row: string): string[] {
  const result: string[] = [];
  let currentToken = '';
  let insideQuotes = false;
  
  for (let i = 0; i < row.length; i++) {
    const char = row[i];
    
    if (char === '"') {
      insideQuotes = !insideQuotes;
    } else if (char === ',' && !insideQuotes) {
      result.push(currentToken);
      currentToken = '';
    } else {
      currentToken += char;
    }
  }
  result.push(currentToken);
  return result;
}

// Auto-categorize based on transaction descriptions
function autoCategorize(title: string): string {
  const name = title.toLowerCase();
  
  if (name.includes('rent') || name.includes('landlord') || name.includes('mortgage') || name.includes('apartment')) {
    return 'Rent';
  }
  if (
    name.includes('uber') || 
    name.includes('lyft') || 
    name.includes('transit') || 
    name.includes('subway') || 
    name.includes('metro') || 
    name.includes('taxi') || 
    name.includes('gas') || 
    name.includes('chevron') || 
    name.includes('shell') || 
    name.includes('mobil')
  ) {
    return 'Transport';
  }
  if (
    name.includes('walmart') || 
    name.includes('target') || 
    name.includes('safeway') || 
    name.includes('kroger') || 
    name.includes('grocer') || 
    name.includes('whole foods') || 
    name.includes('trader joe') || 
    name.includes('supermarket') ||
    name.includes('costco')
  ) {
    return 'Groceries';
  }
  if (
    name.includes('restaurant') || 
    name.includes('cafe') || 
    name.includes('starbucks') || 
    name.includes('mcdonald') || 
    name.includes('deli') || 
    name.includes('bar') || 
    name.includes('pub') || 
    name.includes('pizza') || 
    name.includes('grill') || 
    name.includes('dining') ||
    name.includes('bakery') ||
    name.includes('chipotle')
  ) {
    return 'Dining Out';
  }
  if (
    name.includes('netflix') || 
    name.includes('spotify') || 
    name.includes('hulu') || 
    name.includes('disney') || 
    name.includes('steam') || 
    name.includes('playstation') || 
    name.includes('cinema') || 
    name.includes('movie') || 
    name.includes('concert') ||
    name.includes('hbo') ||
    name.includes('youtube premium')
  ) {
    return 'Entertainment';
  }
  if (
    name.includes('salary') || 
    name.includes('paycheck') || 
    name.includes('payroll') || 
    name.includes('employer') || 
    name.includes('stripe payout') || 
    name.includes('venmo cashout') ||
    name.includes('direct deposit')
  ) {
    return 'Salary';
  }
  if (
    name.includes('electric') || 
    name.includes('power') || 
    name.includes('water') || 
    name.includes('comcast') || 
    name.includes('verizon') || 
    name.includes('at&t') || 
    name.includes('wifi') || 
    name.includes('utility') || 
    name.includes('trash') ||
    name.includes('heating')
  ) {
    return 'Utilities';
  }
  
  return 'Discretionary';
}

export function parseCSV(text: string): Omit<Transaction, 'id'>[] {
  const transactions: Omit<Transaction, 'id'>[] = [];
  const lines = text.split(/\r?\n/);
  
  if (lines.length === 0) return [];
  
  // Find first non-empty line
  let startIndex = 0;
  while (startIndex < lines.length && lines[startIndex].trim() === '') {
    startIndex++;
  }
  
  if (startIndex >= lines.length) return [];
  
  const firstLine = lines[startIndex];
  const columns = parseCSVRow(firstLine);
  
  // Check if first line is headers
  const isHeader = columns.some(col => {
    const c = col.toLowerCase();
    return c.includes('date') || c.includes('amount') || c.includes('desc') || c.includes('title') || c.includes('category') || c.includes('type');
  });
  
  let headers: string[] = [];
  if (isHeader) {
    headers = columns.map(col => col.toLowerCase().trim());
    startIndex++;
  } else {
    headers = ['date', 'title', 'amount', 'category'];
  }
  
  const dateIndex = headers.findIndex(h => h.includes('date'));
  const titleIndex = headers.findIndex(h => h.includes('desc') || h.includes('title') || h.includes('payee') || h.includes('name') || h.includes('memo'));
  const amountIndex = headers.findIndex(h => h.includes('amount') || h.includes('value') || h.includes('sum') || h.includes('charge') || h.includes('payment'));
  const categoryIndex = headers.findIndex(h => h.includes('category') || h.includes('group'));
  const typeIndex = headers.findIndex(h => h.includes('type') || h.includes('dir'));
  
  const dateFormats = [
    // Standard formats
    /^\d{4}-\d{2}-\d{2}$/, // YYYY-MM-DD
    /^\d{2}\/\d{2}\/\d{4}$/, // MM/DD/YYYY or DD/MM/YYYY
    /^\d{4}\/\d{2}\/\d{2}$/, // YYYY/MM/DD
    /^\d{2}-\d{2}-\d{4}$/, // DD-MM-YYYY
  ];
  
  for (let i = startIndex; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    
    const rowValues = parseCSVRow(line);
    if (rowValues.length === 0 || rowValues[0].trim() === '') continue;
    
    // Extract Title
    let title = 'Imported Transaction';
    if (titleIndex >= 0 && titleIndex < rowValues.length) {
      title = rowValues[titleIndex].replace(/"/g, '').trim() || title;
    }
    
    // Extract Amount
    let amount = 0;
    if (amountIndex >= 0 && amountIndex < rowValues.length) {
      const amountStr = rowValues[amountIndex]
        .replace(/[$\",]/g, '')
        .trim();
      amount = parseFloat(amountStr) || 0;
    }
    
    // Extract Date
    let dateStr = new Date().toISOString().split('T')[0]; // Default to today
    if (dateIndex >= 0 && dateIndex < rowValues.length) {
      const cleanDate = rowValues[dateIndex].trim().replace(/"/g, '');
      
      // Try to reformat date to YYYY-MM-DD
      if (/^\d{4}-\d{2}-\d{2}$/.test(cleanDate)) {
        dateStr = cleanDate;
      } else if (/^\d{2}\/\d{2}\/\d{4}$/.test(cleanDate)) {
        // MM/DD/YYYY or DD/MM/YYYY -> We try to guess or split.
        // Let's assume MM/DD/YYYY (US standard) or convert safely
        const parts = cleanDate.split('/');
        if (parts.length === 3) {
          // If first part is > 12, it must be DD/MM/YYYY
          const p0 = parseInt(parts[0], 10);
          const p1 = parseInt(parts[1], 10);
          if (p0 > 12) {
            // DD/MM/YYYY
            dateStr = `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
          } else {
            // MM/DD/YYYY
            dateStr = `${parts[2]}-${parts[0].padStart(2, '0')}-${parts[1].padStart(2, '0')}`;
          }
        }
      } else if (/^\d{2}-\d{2}-\d{4}$/.test(cleanDate)) {
        const parts = cleanDate.split('-');
        if (parts.length === 3) {
          const p0 = parseInt(parts[0], 10);
          if (p0 > 12) {
            dateStr = `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
          } else {
            dateStr = `${parts[2]}-${parts[0].padStart(2, '0')}-${parts[1].padStart(2, '0')}`;
          }
        }
      }
    }
    
    // Extract Category
    let category = 'Discretionary';
    if (categoryIndex >= 0 && categoryIndex < rowValues.length) {
      category = rowValues[categoryIndex].replace(/"/g, '').trim() || category;
    }
    
    // Extract Type
    let type: 'income' | 'expense' = 'expense';
    if (typeIndex >= 0 && typeIndex < rowValues.length) {
      const typeStr = rowValues[typeIndex].toLowerCase();
      if (typeStr.includes('in') || typeStr.includes('cr') || typeStr.includes('deposit') || typeStr.includes('salary')) {
        type = 'income';
      }
    } else {
      if (amount < 0) {
        type = 'expense';
        amount = Math.abs(amount);
      } else if (amount > 0) {
        const lowTitle = title.toLowerCase();
        if (
          category.toLowerCase().includes('income') || 
          category.toLowerCase().includes('salary') || 
          lowTitle.includes('salary') || 
          lowTitle.includes('deposit') || 
          lowTitle.includes('paycheck') ||
          lowTitle.includes('payroll')
        ) {
          type = 'income';
        } else {
          type = 'expense';
        }
      }
    }
    
    if (category === 'Discretionary') {
      category = autoCategorize(title);
    }
    
    transactions.push({
      date: dateStr,
      title,
      category,
      amount,
      type,
    });
  }
  
  return transactions;
}
