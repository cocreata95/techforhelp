/**
 * Afloat Scraper Agent Template (Local Playwright Script)
 * 
 * Purpose: Automatically logs into a mock/real banking portal,
 * downloads transaction logs, and POSTs them to your local Afloat API.
 * 
 * To run:
 * 1. Install playwright: npm install playwright
 * 2. Run script: node scripts/sync-bank.js
 */

const { chromium } = require('playwright');
const readline = require('readline');

// Helper to prompt user for input (e.g., 2FA or Password)
function promptUser(query) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  return new Promise(resolve => rl.question(query, ans => {
    rl.close();
    resolve(ans);
  }));
}

async function runScraper() {
  console.log('🚀 Starting Local Afloat Scraping Agent...');
  
  // 1. Get credentials safely
  // Instead of hardcoding, we can load from local environment variables or ask in real-time
  const username = process.env.BANK_USERNAME || await promptUser('Enter Bank Username: ');
  const password = process.env.BANK_PASSWORD || await promptUser('Enter Bank Password: ');
  
  console.log('🌐 Opening local browser instance...');
  const browser = await chromium.launch({ headless: false }); // Open browser visibly so user can see it
  const page = await browser.newPage();
  
  try {
    // 2. Navigate to Bank Login Page (Using a mock URL for demonstration)
    console.log('🔑 Navigating to banking portal...');
    await page.goto('https://mock-bank-portal-demo.com/login');
    
    // Fill credentials
    await page.fill('#username-input', username);
    await page.fill('#password-input', password);
    await page.click('#submit-login');
    
    // 3. Handle 2-Factor Authentication (2FA) if prompt is detected
    if (await page.isVisible('#mfa-token-field')) {
      console.log('🔒 Security Check: Bank requires 2FA.');
      const mfaCode = await promptUser('Enter the 2FA code sent to your phone: ');
      await page.fill('#mfa-token-field', mfaCode);
      await page.click('#submit-mfa');
    }
    
    // 4. Navigate to statement log and download CSV
    console.log('📁 Navigating to Transaction Statements...');
    await page.waitForURL('**/dashboard');
    await page.click('text=Download CSV statement');
    
    // Read the mock transaction data from page or capture download
    // For this mock template, we simulate reading a generated CSV string
    const simulatedCSV = `
Date,Description,Amount,Category,Type
2026-08-14,Uber Ride,-24.50,Transport,expense
2026-08-15,Starbucks Coffee,-6.80,Dining Out,expense
2026-08-15,Employers Paycheck,2250.00,Salary,income
2026-08-16,Amazon Purchase,-85.00,Discretionary,expense
    `.trim();
    
    console.log('✅ Statements retrieved successfully!');
    
    // 5. Upload to local Afloat server
    console.log('📡 Syncing transactions with local database at http://localhost:3000/api/transactions ...');
    const response = await page.evaluate(async (csvData) => {
      const res = await fetch('http://localhost:3000/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ csvText: csvData })
      });
      return res.json();
    }, simulatedCSV);
    
    if (response.success) {
      console.log(`🎉 Sync Completed! Imported ${response.count} transactions into Afloat.`);
    } else {
      console.error('❌ Failed to sync with Afloat API:', response.error);
    }
    
  } catch (error) {
    console.error('❌ Scraper Agent encountered an error:', error.message);
  } finally {
    console.log('🔌 Closing browser...');
    await browser.close();
  }
}

runScraper();
