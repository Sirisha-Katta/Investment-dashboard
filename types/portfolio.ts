export interface StockHolding {
  id: string;
  particulars: string; 
  purchasePrice: number;
  quantity: number;
  investment: number; 
  portfolioPercentage: number; 
  exchange: 'NSE' | 'BSE';
  sector: string; 
  symbol: string; 
  
  // Dynamic data (fetched from APIs)
  cmp?: number; 
  presentValue?: number; 
  gainLoss?: number; 
  gainLossPercentage?: number;
  peRatio?: number;
  latestEarnings?: number;
  
  // Additional fields from your Excel
  marketCap?: number;
  revenue?: number;
  ebitda?: number;
  ebitdaPercentage?: number;
  pat?: number;
  patPercentage?: number;
  debtToEquity?: number;
  bookValue?: number;
  priceToSales?: number;
  priceToBook?: number;
}

export interface SectorSummary {
  sectorName: string;
  totalInvestment: number;
  totalPresentValue: number;
  totalGainLoss: number;
  gainLossPercentage: number;
  stocks: StockHolding[];
}

export interface PortfolioSummary {
  totalInvestment: number;
  totalPresentValue: number;
  totalGainLoss: number;
  totalGainLossPercentage: number;
  sectors: SectorSummary[];
}