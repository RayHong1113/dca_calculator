export interface StockOption {
  symbol: string;
  name: string;
  assetType?: string;
}

export interface SelectedAsset extends StockOption {
  color: string;
}

export const MAX_SELECTED_ASSETS = 5;

export const ASSET_COLORS = [
  '#15803d', // Forest Green
  '#d97706', // Golden Amber
  '#7c3aed', // Vivid Purple
  '#dc2626', // Crimson Red
  '#0e7490', // Ocean Cyan
] as const;

export const POPULAR_ASSETS: readonly StockOption[] = [
  { symbol: 'AAPL', name: 'Apple Inc.', assetType: 'Stock' },
  { symbol: 'SPY', name: 'SPDR S&P 500 ETF Trust', assetType: 'ETF' },
  { symbol: 'QQQ', name: 'Invesco QQQ Trust (Nasdaq-100)', assetType: 'ETF' },
  { symbol: 'VOO', name: 'Vanguard S&P 500 ETF', assetType: 'ETF' },
  { symbol: 'VTI', name: 'Vanguard Total Stock Market ETF', assetType: 'ETF' },
  { symbol: 'MSFT', name: 'Microsoft Corporation', assetType: 'Stock' },
  { symbol: 'NVDA', name: 'NVIDIA Corporation', assetType: 'Stock' },
  { symbol: 'GOOGL', name: 'Alphabet Inc. (Class A)', assetType: 'Stock' },
  { symbol: 'AMZN', name: 'Amazon.com, Inc.', assetType: 'Stock' },
  { symbol: 'META', name: 'Meta Platforms, Inc.', assetType: 'Stock' },
  { symbol: 'TSLA', name: 'Tesla, Inc.', assetType: 'Stock' },
  { symbol: 'SCHD', name: 'Schwab U.S. Dividend Equity ETF', assetType: 'ETF' },
  { symbol: 'BRK-B', name: 'Berkshire Hathaway Inc. (Class B)', assetType: 'Stock' },
  { symbol: 'JPM', name: 'JPMorgan Chase & Co.', assetType: 'Stock' },
  { symbol: 'AMD', name: 'Advanced Micro Devices, Inc.', assetType: 'Stock' },
  { symbol: 'NFLX', name: 'Netflix, Inc.', assetType: 'Stock' },
];

export const DEFAULT_SELECTED_ASSETS: SelectedAsset[] = [
  {
    ...POPULAR_ASSETS[0],
    color: ASSET_COLORS[0],
  },
];

export const getNextAssetColor = (existing: readonly SelectedAsset[]): string => {
  const used = new Set(existing.map((asset) => asset.color));
  const available = ASSET_COLORS.find((color) => !used.has(color));
  return available ?? ASSET_COLORS[existing.length % ASSET_COLORS.length];
};
