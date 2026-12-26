import { useEffect, useMemo, useRef, useState } from 'react';
import {
  MAX_SELECTED_ASSETS,
  POPULAR_ASSETS,
  type SelectedAsset,
  type StockOption,
} from '../data/popularAssets';
import { searchStocks } from '../utils/tiingoApi';

interface StockSearchBarProps {
  selectedAssets: SelectedAsset[];
  onAddAsset: (option: StockOption) => void;
  onRemoveAsset: (symbol: string) => void;
  onClearAll: () => void;
}

export function StockSearchBar({
  selectedAssets,
  onAddAsset,
  onRemoveAsset,
  onClearAll,
}: StockSearchBarProps) {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [remoteResults, setRemoteResults] = useState<StockOption[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const selectedSymbols = useMemo(
    () => new Set(selectedAssets.map((asset) => asset.symbol)),
    [selectedAssets]
  );

  // Instant local matches from popular U.S. stocks & ETFs (0 API quota used)
  const localMatches = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return POPULAR_ASSETS.filter((item) => {
      if (selectedSymbols.has(item.symbol)) {
        return false;
      }
      if (!normalized) {
        return true;
      }
      return (
        item.symbol.toLowerCase().includes(normalized) ||
        item.name.toLowerCase().includes(normalized)
      );
    }).slice(0, 8);
  }, [query, selectedSymbols]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Debounced live Tiingo search when user types 2+ characters
  useEffect(() => {
    const trimmed = query.trim();
    if (!isOpen || trimmed.length < 2) {
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setIsSearching(true);
      setSearchError(null);
      try {
        const results = await searchStocks(trimmed, controller.signal);
        setRemoteResults(results);
      } catch (err) {
        if (controller.signal.aborted) {
          return;
        }
        setSearchError(
          err instanceof Error ? err.message : 'Stock search failed.'
        );
        setRemoteResults([]);
      } finally {
        if (!controller.signal.aborted) {
          setIsSearching(false);
        }
      }
    }, 350);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query, isOpen]);

  const hasLiveQuery = isOpen && query.trim().length >= 2;
  const activeRemoteResults = useMemo(
    () => (hasLiveQuery ? remoteResults : []),
    [hasLiveQuery, remoteResults]
  );
  const activeIsSearching = hasLiveQuery && isSearching;
  const activeSearchError = hasLiveQuery ? searchError : null;

  // Merge local matches and Tiingo results without duplicates
  const combinedOptions = useMemo(() => {
    const seen = new Set<string>(selectedSymbols);
    const merged: StockOption[] = [];

    for (const item of [...localMatches, ...activeRemoteResults]) {
      if (!seen.has(item.symbol)) {
        seen.add(item.symbol);
        merged.push(item);
      }
    }

    return merged.slice(0, 10);
  }, [localMatches, activeRemoteResults, selectedSymbols]);

  const isMaxReached = selectedAssets.length >= MAX_SELECTED_ASSETS;

  const handleSelectOption = (option: StockOption) => {
    if (isMaxReached) {
      return;
    }
    onAddAsset(option);
    setQuery('');
    inputRef.current?.focus();
  };

  return (
    <div className="stock-search" ref={containerRef}>
      <div
        className={`stock-search-box${isOpen ? ' open' : ''}`}
        onClick={() => {
          setIsOpen(true);
          inputRef.current?.focus();
        }}
      >
        <div className="stock-tags-area">
          {selectedAssets.map((asset) => (
            <span key={asset.symbol} className="stock-tag">
              <span
                className="stock-tag-dot"
                style={{ backgroundColor: asset.color }}
                aria-hidden="true"
              />
              <span className="stock-tag-symbol">{asset.symbol}</span>
              <button
                type="button"
                className="stock-tag-remove"
                aria-label={`Remove ${asset.symbol}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onRemoveAsset(asset.symbol);
                }}
              >
                ×
              </button>
            </span>
          ))}

          <input
            ref={inputRef}
            type="text"
            className="stock-search-input"
            value={query}
            disabled={isMaxReached}
            placeholder={
              isMaxReached
                ? `Max ${MAX_SELECTED_ASSETS} assets selected`
                : selectedAssets.length === 0
                  ? 'Search U.S. stocks or ETFs (e.g. AAPL, SPY, NVDA)...'
                  : 'Add another ticker to compare...'
            }
            onFocus={() => setIsOpen(true)}
            onChange={(e) => {
              setQuery(e.target.value);
              setIsOpen(true);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Backspace' && query === '' && selectedAssets.length > 0) {
                onRemoveAsset(selectedAssets[selectedAssets.length - 1].symbol);
              } else if (e.key === 'Escape') {
                setIsOpen(false);
              }
            }}
          />
        </div>

        <div className="stock-search-actions">
          {(selectedAssets.length > 0 || query.length > 0) && (
            <button
              type="button"
              className="stock-search-icon-btn"
              aria-label="Clear all selected stocks"
              onClick={(e) => {
                e.stopPropagation();
                setQuery('');
                onClearAll();
                inputRef.current?.focus();
              }}
            >
              ×
            </button>
          )}
          <button
            type="button"
            className="stock-search-chevron"
            aria-label={isOpen ? 'Close stock list' : 'Open stock list'}
            onClick={(e) => {
              e.stopPropagation();
              setIsOpen((prev) => !prev);
            }}
          >
            {isOpen ? '▲' : '▼'}
          </button>
        </div>
      </div>

      {isOpen && (
        <div className="stock-dropdown" role="listbox" aria-label="Stock search results">
          <div className="stock-dropdown-list">
            {isMaxReached ? (
              <div className="stock-dropdown-status">
                Maximum of {MAX_SELECTED_ASSETS} assets reached. Remove one to add another.
              </div>
            ) : (
              <>
                {activeIsSearching && (
                  <div className="stock-dropdown-status">Searching Tiingo...</div>
                )}
                {activeSearchError && (
                  <div className="stock-dropdown-error">{activeSearchError}</div>
                )}
                {!activeIsSearching && combinedOptions.length === 0 && (
                  <div className="stock-dropdown-status">
                    No matching U.S. stocks or ETFs found.
                  </div>
                )}
                {combinedOptions.map((option) => (
                  <button
                    key={option.symbol}
                    type="button"
                    role="option"
                    aria-selected={false}
                    className="stock-dropdown-item"
                    onClick={() => handleSelectOption(option)}
                  >
                    <span className="stock-option-symbol">{option.symbol}</span>
                    <span className="stock-option-name">{option.name}</span>
                    {option.assetType && (
                      <span className="stock-option-type">{option.assetType}</span>
                    )}
                  </button>
                ))}
              </>
            )}
          </div>

          <div className="stock-dropdown-footer">
            <span className="stock-dropdown-hint">
              {selectedAssets.length}/{MAX_SELECTED_ASSETS} selected · Powered by Tiingo
            </span>
            <button
              type="button"
              className="stock-dropdown-close"
              onClick={() => setIsOpen(false)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
