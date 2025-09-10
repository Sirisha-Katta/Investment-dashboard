
import React from 'react';
import { StockHolding } from '../types/portfolio';

interface PortfolioTableProps {
  holdings: StockHolding[];
  loading: boolean;
}

const PortfolioTable: React.FC<PortfolioTableProps> = ({ holdings, loading }) => {
  const formatCurrency = (amount?: number) =>
    amount == null ? '—' : new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2,
    }).format(amount);

  const formatNumber = (num?: number, decimals = 2) =>
    num == null ? '—' : num.toFixed(decimals);

  const formatPercentage = (num?: number) =>
    num == null ? '—' : `${num.toFixed(2)}%`;

  const getGainLossStyle = (val?: number) => ({
    color: val == null ? '#9ca3af' : val >= 0 ? '#10b981' : '#ef4444',
    fontWeight: val != null ? 'bold' : 'normal'
  });

  const getGainLossBgStyle = (val?: number) => ({
    backgroundColor: val == null ? 'rgba(107, 114, 128, 0.1)' : val >= 0 ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)'
  });

  const spinnerStyle: React.CSSProperties = {
    width: '48px',
    height: '48px',
    border: '4px solid #60a5fa',
    borderTop: '4px solid transparent',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
    margin: '0 auto 16px'
  };

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '256px'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={spinnerStyle}></div>
          <p style={{ color: '#93c5fd' }}>Loading portfolio data...</p>
          <style>{`
            @keyframes spin {
              0% { transform: rotate(0deg); }
              100% { transform: rotate(360deg); }
            }
          `}</style>
        </div>
      </div>
    );
  }

  if (!holdings || holdings.length === 0) {
    return (
      <div style={{
        textAlign: 'center',
        color: '#93c5fd',
        padding: '40px 0'
      }}>
        <div style={{
          width: '64px',
          height: '64px',
          backgroundColor: 'rgba(59, 130, 246, 0.2)',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 16px'
        }}>
          <svg style={{ width: '32px', height: '32px', color: '#60a5fa' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
        </div>
        <p style={{ fontSize: '18px' }}>No holdings found</p>
        <p style={{ fontSize: '14px', color: '#7dd3fc', marginTop: '8px' }}>Your portfolio is empty or still loading</p>
      </div>
    );
  }

  return (
    <div style={{ overflowX: 'auto' }}>
      <div style={{ display: 'inline-block', minWidth: '100%', verticalAlign: 'middle' }}>
        <div style={{
          overflow: 'hidden',
          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          borderRadius: '8px'
        }}>
          <table style={{ minWidth: '100%', borderCollapse: 'collapse' }}>
            <thead style={{ background: 'linear-gradient(to right, rgba(51, 65, 85, 0.5), rgba(30, 64, 175, 0.5))' }}>
              <tr>
                {[
                  { label: 'Particulars', align: 'left' },
                  { label: 'Purchase Price', align: 'right' },
                  { label: 'Qty', align: 'right' },
                  { label: 'Investment', align: 'right' },
                  { label: 'Portfolio (%)', align: 'right' },
                  { label: 'Exchange', align: 'center' },
                  { label: 'CMP', align: 'right' },
                  { label: 'Present Value', align: 'right' },
                  { label: 'Gain/Loss', align: 'right' },
                  { label: 'P/E Ratio', align: 'right' },
                  { label: 'Latest Earnings', align: 'right' }
                ].map((header) => (
                  <th 
                    key={header.label} 
                    style={{
                      padding: '16px',
                      textAlign: header.align as any,
                      fontSize: '12px',
                      fontWeight: 'bold',
                      color: '#93c5fd',
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                      borderBottom: '1px solid rgba(255, 255, 255, 0.1)'
                    }}
                  >
                    {header.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {holdings.map((h, idx) => (
                <tr 
                  key={h.id} 
                  style={{
                    backgroundColor: idx % 2 === 0 ? 'rgba(255, 255, 255, 0.05)' : 'transparent',
                    transition: 'background-color 0.2s',
                    cursor: 'pointer'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = idx % 2 === 0 ? 'rgba(255, 255, 255, 0.05)' : 'transparent'}
                >
                  {/* Particulars */}
                  <td style={{ padding: '16px', whiteSpace: 'nowrap' }}>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <div style={{ flexShrink: 0, height: '40px', width: '40px' }}>
                        <div style={{
                          height: '40px',
                          width: '40px',
                          borderRadius: '50%',
                          background: 'linear-gradient(to bottom right, #3b82f6, #9333ea)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}>
                          <span style={{
                            color: 'white',
                            fontWeight: 'bold',
                            fontSize: '14px'
                          }}>
                            {h.particulars.substring(0, 2).toUpperCase()}
                          </span>
                        </div>
                      </div>
                      <div style={{ marginLeft: '12px' }}>
                        <div style={{ fontSize: '14px', fontWeight: 'bold', color: 'white' }}>{h.particulars}</div>
                        <div style={{ fontSize: '12px', color: '#d1d5db' }}>{h.symbol}</div>
                        <div style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          padding: '2px 8px',
                          borderRadius: '9999px',
                          fontSize: '12px',
                          fontWeight: '500',
                          backgroundColor: 'rgba(59, 130, 246, 0.2)',
                          color: '#7dd3fc',
                          marginTop: '4px'
                        }}>
                          {h.sector}
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Purchase Price */}
                  <td style={{
                    padding: '16px',
                    textAlign: 'right',
                    fontSize: '14px',
                    color: '#d1d5db',
                    fontWeight: '500'
                  }}>
                    {formatCurrency(h.purchasePrice)}
                  </td>

                  {/* Quantity */}
                  <td style={{
                    padding: '16px',
                    textAlign: 'right',
                    fontSize: '14px',
                    fontWeight: 'bold',
                    color: 'white'
                  }}>
                    {h.quantity}
                  </td>

                  {/* Investment */}
                  <td style={{
                    padding: '16px',
                    textAlign: 'right',
                    fontSize: '14px',
                    color: '#d1d5db',
                    fontWeight: '500'
                  }}>
                    {formatCurrency(h.investment)}
                  </td>

                  {/* Portfolio Percentage */}
                  <td style={{
                    padding: '16px',
                    textAlign: 'right',
                    fontSize: '14px',
                    color: '#d1d5db'
                  }}>
                    {formatPercentage(h.portfolioPercentage)}
                  </td>

                  {/* Exchange */}
                  <td style={{ padding: '16px', textAlign: 'center' }}>
                    <span style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      padding: '4px 12px',
                      borderRadius: '9999px',
                      fontSize: '12px',
                      fontWeight: 'bold',
                      background: 'linear-gradient(to right, rgba(168, 85, 247, 0.2), rgba(236, 72, 153, 0.2))',
                      color: '#c084fc',
                      border: '1px solid rgba(168, 85, 247, 0.3)'
                    }}>
                      {h.exchange}
                    </span>
                  </td>

                  {/* Current Market Price */}
                  <td style={{ padding: '16px', textAlign: 'right', fontSize: '14px' }}>
                    <div style={{
                      fontWeight: 'bold',
                      fontSize: '18px',
                      color: '#fbbf24'
                    }}>
                      {formatCurrency(h.cmp)}
                    </div>
                  </td>

                  {/* Present Value */}
                  <td style={{
                    padding: '16px',
                    textAlign: 'right',
                    fontSize: '14px',
                    fontWeight: '600',
                    color: 'white'
                  }}>
                    {formatCurrency(h.presentValue)}
                  </td>

                  {/* Gain/Loss */}
                  <td style={{ padding: '16px', textAlign: 'right', fontSize: '14px' }}>
                    <div style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      ...getGainLossBgStyle(h.gainLoss),
                      border: `1px solid ${h.gainLoss && h.gainLoss >= 0 ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`
                    }}>
                      <div style={{ textAlign: 'center' }}>
                        <div style={{
                          fontSize: '14px',
                          ...getGainLossStyle(h.gainLoss)
                        }}>
                          {formatCurrency(h.gainLoss)}
                        </div>
                        <div style={{
                          fontSize: '12px',
                          ...getGainLossStyle(h.gainLossPercentage)
                        }}>
                          {formatPercentage(h.gainLossPercentage)}
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* P/E Ratio */}
                  <td style={{ padding: '16px', textAlign: 'right', fontSize: '14px', color: '#d1d5db' }}>
                    <div style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      padding: '4px 8px',
                      borderRadius: '6px',
                      backgroundColor: 'rgba(107, 114, 128, 0.1)',
                      color: '#d1d5db'
                    }}>
                      {formatNumber(h.peRatio)}
                    </div>
                  </td>

                  {/* Latest Earnings */}
                  <td style={{ padding: '16px', textAlign: 'right', fontSize: '14px', color: '#d1d5db' }}>
                    <div style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      padding: '4px 8px',
                      borderRadius: '6px',
                      backgroundColor: 'rgba(99, 102, 241, 0.1)',
                      color: '#a5b4fc'
                    }}>
                      {formatNumber(h.latestEarnings)}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Summary Footer */}
      <div style={{
        marginTop: '16px',
        padding: '16px',
        background: 'linear-gradient(to right, rgba(51, 65, 85, 0.3), rgba(30, 64, 175, 0.3))',
        borderRadius: '8px',
        border: '1px solid rgba(255, 255, 255, 0.1)'
      }}>
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: '14px'
        }}>
          <div style={{ color: '#93c5fd' }}>
            <span style={{ fontWeight: '500' }}>Total Holdings:</span> 
            <span style={{ fontWeight: 'bold', color: 'white', marginLeft: '4px' }}>{holdings.length}</span>
          </div>
          <div style={{ color: '#93c5fd' }}>
            <span style={{ fontWeight: '500' }}>Last Updated:</span> 
            <span style={{ fontWeight: 'bold', color: '#10b981', marginLeft: '4px' }}>Live</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PortfolioTable;