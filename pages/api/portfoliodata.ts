import { NextApiRequest, NextApiResponse } from "next";
import yahooFinance from "yahoo-finance2";
import * as cheerio from "cheerio";

const FMP_API_KEY = process.env.FMP_API_KEY;

// 🔹 In-memory cache
const cache = new Map<string, { data: any; expiry: number }>();

const cachedFetch = async <T>(
  key: string,
  fetchFn: () => Promise<T>,
  ttl: number // smart TTL passed per call
): Promise<T> => {
  if (cache.has(key)) {
    const { data, expiry } = cache.get(key)!;
    if (Date.now() < expiry) {
      console.log(`CACHE HIT for ${key}`);
      return data;
    }
    cache.delete(key);
  }
  console.log(`CACHE MISS for ${key} → fetching fresh data...`);
  const data = await fetchFn();
  cache.set(key, { data, expiry: Date.now() + ttl });
  return data;
};

// 🔹 Stock list
const stockList = [
  { symbol: "BAJFINANCE", particulars: "Bajaj Finance", sector: "Financials", purchasePrice: 7000, quantity: 2 },
  { symbol: "HDFCBANK", particulars: "HDFC Bank", sector: "Financials", purchasePrice: 1500, quantity: 10 },
  { symbol: "ICICIBANK", particulars: "ICICI Bank", sector: "Financials", purchasePrice: 1200, quantity: 5 },
  { symbol: "TATAPOWER", particulars: "Tata Power", sector: "Power", purchasePrice: 250, quantity: 20 },
  { symbol: "DMART", particulars: "Dmart", sector: "Consumer", purchasePrice: 4000, quantity: 2 },
  { symbol: "INFY", particulars: "Infosys", sector: "IT", purchasePrice: 1600, quantity: 5 }
];

// 🔹 Yahoo mapping
const symbolMapping: Record<string, string> = {
  BAJFINANCE: "BAJFINANCE.NS",
  HDFCBANK: "HDFCBANK.NS",
  ICICIBANK: "ICICIBANK.NS",
  TATAPOWER: "TATAPOWER.NS",
  DMART: "DMART.NS",
  INFY: "INFY.NS"
};

// 🔹 Screener.in scraping (P/E only)
async function scrapePERatio(symbol: string): Promise<number | null> {
  try {
    const url = `https://www.screener.in/company/${symbol}/consolidated/`;
    const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" } });
    const data = await res.text();
    const $ = cheerio.load(data);

    let peRatio: number | null = null;
    $("li").each((_, el) => {
      const text = $(el).text().trim();
      if (text.startsWith("P/E:")) {
        const value = text.replace("P/E:", "").trim();
        const num = parseFloat(value);
        if (!isNaN(num)) peRatio = num;
      }
    });

    return peRatio;
  } catch {
    return null;
  }
}

// 🔹 MoneyControl fallback (CMP + EPS)
const moneyControlUrls: Record<string, string> = {
  BAJFINANCE: "https://www.moneycontrol.com/india/stockpricequote/finance-nbfc/bajajfinance/BAF",
  HDFCBANK: "https://www.moneycontrol.com/india/stockpricequote/banks-private-sector/hdfcbank/HDF01",
  ICICIBANK: "https://www.moneycontrol.com/india/stockpricequote/banks-private-sector/icicibank/ICI02",
  TATAPOWER: "https://www.moneycontrol.com/india/stockpricequote/power-generationdistribution/tatapowerco/TPC",
  DMART: "https://www.moneycontrol.com/india/stockpricequote/retail/avenuesupermarts/AS19",
};

async function scrapeMoneyControl(symbol: string) {
  try {
    const url = moneyControlUrls[symbol];
    if (!url) return { cmp: null, latestEarnings: null };

    const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" } });
    const data = await res.text();
    const $ = cheerio.load(data);

    // CMP
    const cmpText = $(".inprice1").first().text().trim().replace(/,/g, "");
    const cmp = parseFloat(cmpText) || null;

    // EPS (TTM)
    let latestEarnings: number | null = null;
    $("td").each((_, el) => {
      const label = $(el).text().trim();
      if (label.includes("EPS")) {
        const value = $(el).next("td").text().trim().replace(/,/g, "");
        const num = parseFloat(value);
        if (!isNaN(num)) latestEarnings = num;
      }
    });

    return { cmp, latestEarnings };
  } catch {
    return { cmp: null, latestEarnings: null };
  }
}

// 🔹 Financial Modeling Prep API (EPS + P/E)
async function getFinancialData(symbol: string) {
  try {
    const fmpSymbol = `${symbol}.NS`;

    const profile = await cachedFetch(
      `fmp-profile-${symbol}`,
      async () => {
        const res = await fetch(`https://financialmodelingprep.com/api/v3/profile/${fmpSymbol}?apikey=${FMP_API_KEY}`);
        return res.json();
      },
      5 * 60 * 1000 // 5 min TTL for fundamentals
    );

    const earnings = await cachedFetch(
      `fmp-earnings-${symbol}`,
      async () => {
        const res = await fetch(`https://financialmodelingprep.com/api/v3/income-statement/${fmpSymbol}?limit=1&apikey=${FMP_API_KEY}`);
        return res.json();
      },
      5 * 60 * 1000 // 5 min TTL
    );

    return {
      peRatio: profile?.[0]?.pe || null,
      latestEarnings: earnings?.[0]?.eps || null,
    };
  } catch {
    return { peRatio: null, latestEarnings: null };
  }
}

// 🔹 Process a stock
async function processStock(stock: typeof stockList[0], index: number, totalInvestment: number) {
  let cmp: number | null = null;
  let peRatio: number | null = null;
  let latestEarnings: number | null = null;

  const yahooSymbol = symbolMapping[stock.symbol] || `${stock.symbol}.NS`;

  try {
    // 1. CMP from Yahoo Finance (short TTL = 15s)
    try {
      const quote = await cachedFetch(
        `yahoo-quote-${stock.symbol}`,
        async () => yahooFinance.quote(yahooSymbol, { fields: ["regularMarketPrice"] }),
        15 * 1000 // 15s TTL
      );
      cmp = (quote as any)?.regularMarketPrice || null;
    } catch {}

    // 2. Fundamentals from FMP (long TTL = 5m)
    const fmpData = await getFinancialData(stock.symbol);
    peRatio = fmpData.peRatio;
    latestEarnings = fmpData.latestEarnings;

    // 3. Screener.in fallback for P/E
    if (!peRatio) {
      const scrapedPE = await scrapePERatio(stock.symbol);
      if (scrapedPE) peRatio = scrapedPE;
    }

    // 4. MoneyControl fallback for CMP & EPS
    if (!cmp || !latestEarnings) {
      const scraped = await scrapeMoneyControl(stock.symbol);
      cmp = scraped.cmp || cmp;
      latestEarnings = scraped.latestEarnings || latestEarnings;
    }

    // 5. If P/E still missing, calculate it
    if ((!peRatio || peRatio === null) && cmp && latestEarnings) {
      const calculatedPE = cmp / latestEarnings;
      if (!isNaN(calculatedPE) && calculatedPE > 0) {
        peRatio = parseFloat(calculatedPE.toFixed(2));
      }
    }

    // Portfolio calculations
    const investment = stock.purchasePrice * stock.quantity;
    const presentValue = (cmp || 0) * stock.quantity;
    const gainLoss = presentValue - investment;
    const gainLossPercentage = investment ? (gainLoss / investment) * 100 : 0;
    const portfolioPercentage = (investment / totalInvestment) * 100;

    return {
      id: `${stock.symbol}-${index}`,
      ...stock,
      symbol: yahooSymbol,
      investment,
      cmp,
      peRatio,
      latestEarnings,
      presentValue,
      gainLoss,
      gainLossPercentage,
      portfolioPercentage,
      exchange: "NSE",
    };
  } catch (err) {
    const investment = stock.purchasePrice * stock.quantity;
    return {
      id: `${stock.symbol}-${index}`,
      ...stock,
      symbol: stock.symbol,
      cmp: null,
      peRatio: null,
      latestEarnings: null,
      investment,
      presentValue: 0,
      gainLoss: 0,
      gainLossPercentage: 0,
      portfolioPercentage: (investment / totalInvestment) * 100,
      exchange: "NSE",
      error: (err as Error).message,
    };
  }
}

// 🔹 Delay for rate limiting
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// 🔹 API Handler
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const totalInvestment = stockList.reduce((sum, s) => sum + s.purchasePrice * s.quantity, 0);

    const results: any[] = [];
    const CONCURRENT_LIMIT = 5;

    for (let i = 0; i < stockList.length; i += CONCURRENT_LIMIT) {
      const chunk = stockList.slice(i, i + CONCURRENT_LIMIT);
      const chunkResults = await Promise.all(chunk.map((stock, idx) => processStock(stock, i + idx, totalInvestment)));
      results.push(...chunkResults);
      if (i + CONCURRENT_LIMIT < stockList.length) await delay(2000); // Rate limit
    }

    // Sector summary
    const sectors: any[] = [];
    results.forEach((stock) => {
      let sector = sectors.find((s) => s.sectorName === stock.sector);
      if (!sector) {
        sector = { sectorName: stock.sector, totalInvestment: 0, totalPresentValue: 0, totalGainLoss: 0, gainLossPercentage: 0, stocks: [] };
        sectors.push(sector);
      }
      sector.totalInvestment += stock.investment;
      sector.totalPresentValue += stock.presentValue;
      sector.totalGainLoss += stock.gainLoss;
      sector.stocks.push(stock);
    });

    sectors.forEach((s) => {
      s.gainLossPercentage = s.totalInvestment ? (s.totalGainLoss / s.totalInvestment) * 100 : 0;
    });

    const totalPresentValue = results.reduce((sum, h) => sum + (h.presentValue || 0), 0);
    const totalGainLoss = totalPresentValue - totalInvestment;
    const totalGainLossPercentage = totalInvestment ? (totalGainLoss / totalInvestment) * 100 : 0;

    res.status(200).json({
      holdings: results,
      summary: { totalInvestment, totalPresentValue, totalGainLoss, totalGainLossPercentage, sectors },
      lastUpdated: new Date().toISOString(),
      dataSource: { prices: "Yahoo / MoneyControl", fundamentals: "FMP / Screener / Calculated" },
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch portfolio data", details: (err as Error).message });
  }
}
