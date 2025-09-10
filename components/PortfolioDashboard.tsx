

"use client";
import React, { useState, useEffect } from 'react';
import PortfolioTable from './PortfolioTable';
import { StockHolding, PortfolioSummary } from '../types/portfolio';

interface PortfolioData {
  holdings: StockHolding[];
  summary: PortfolioSummary;
  lastUpdated: string;
}

const PortfolioDashboard: React.FC = () => {
  const [portfolioData, setPortfolioData] = useState<PortfolioData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPortfolioData = async () => {
    try {
      setError(null);
      const response = await fetch('/api/portfoliodata');

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      setPortfolioData(data);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch portfolio data');
      console.error('Error fetching portfolio data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPortfolioData();
    const interval = setInterval(fetchPortfolioData, 15000);
    return () => clearInterval(interval);
  }, []);

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2,
    }).format(amount);

  const formatPercentage = (num: number) => `${num.toFixed(2)}%`;
  const getGainLossClass = (val: number) => val >= 0 ? '#059669' : '#dc2626';

  const containerStyle: React.CSSProperties = {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 50%, #312e81 100%)',
    position: 'relative',
    overflow: 'hidden'
  };

  const backgroundElementsStyle: React.CSSProperties = {
    position: 'absolute',
    inset: 0
  };

  const pulseAnimation = `
    @keyframes pulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.5; }
    }
    .animate-pulse {
      animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
    }
    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }
    .animate-spin {
      animation: spin 1s linear infinite;
    }
  `;

  if (loading) {
    return (
      <>
        <style>{pulseAnimation}</style>
        <div style={{
          ...containerStyle,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <div style={{
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            gap: '24px'
          }}>
            <div style={{ position: 'relative' }}>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <h3 style={{
                fontSize: '32px',
                fontWeight: 'bold',
                background: 'linear-gradient(to right, #60a5fa, #a855f7)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text'
              }}>
                Loading Portfolio
              </h3>
              <p style={{ color: '#64748b' }} className="animate-pulse">Fetching your investment data...</p>
            </div>
          </div>
        </div>
      </>
    );
  }

  if (error) {
    return (
      <div style={{
        ...containerStyle,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px'
      }}>
        <div style={{
          maxWidth: '448px',
          width: '100%',
          background: 'linear-gradient(135deg, rgba(244, 63, 94, 0.1), rgba(220, 38, 38, 0.1))',
          backdropFilter: 'blur(16px)',
          border: '1px solid rgba(244, 63, 94, 0.2)',
          borderRadius: '24px',
          padding: '32px',
          textAlign: 'center',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)'
        }}>
          <div style={{
            width: '80px',
            height: '80px',
            background: 'linear-gradient(135deg, #f43f5e, #dc2626)',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 24px',
            boxShadow: '0 0 50px rgba(244, 63, 94, 0.25)'
          }}>
            <svg style={{ width: '40px', height: '40px', color: 'white' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <h3 style={{
            fontSize: '32px',
            fontWeight: 'bold',
            color: '#fda4af',
            marginBottom: '12px'
          }}>Connection Failed</h3>
          <p style={{
            color: 'rgba(253, 164, 175, 0.8)',
            marginBottom: '32px',
            lineHeight: '1.6'
          }}>{error}</p>
          <button
            onClick={() => {
              setLoading(true);
              setError(null);
              fetchPortfolioData();
            }}
            style={{
              width: '100%',
              background: 'linear-gradient(to right, #f43f5e, #dc2626)',
              color: 'white',
              padding: '16px 32px',
              borderRadius: '16px',
              fontWeight: '600',
              border: 'none',
              cursor: 'pointer',
              transition: 'all 0.3s',
              boxShadow: '0 0 25px rgba(244, 63, 94, 0.25)'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'linear-gradient(to right, #e11d48, #b91c1c)';
              e.currentTarget.style.transform = 'scale(1.05)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'linear-gradient(to right, #f43f5e, #dc2626)';
              e.currentTarget.style.transform = 'scale(1)';
            }}
          >
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  if (!portfolioData || portfolioData.holdings.length === 0) {
    return (
      <div style={{
        ...containerStyle,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <div style={{
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          gap: '24px'
        }}>
          <div style={{
            width: '96px',
            height: '96px',
            background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.2), rgba(168, 85, 247, 0.2))',
            borderRadius: '24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto'
          }}>
            <svg style={{ width: '48px', height: '48px', color: '#60a5fa' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <h3 style={{ fontSize: '32px', fontWeight: 'bold', color: '#cbd5e1' }}>Portfolio Empty</h3>
            <p style={{ color: '#64748b' }}>No investment data available</p>
          </div>
        </div>
      </div>
    );
  }

  const { summary, lastUpdated } = portfolioData;

  return (
    <>
      <style>{pulseAnimation}</style>
      <div style={containerStyle}>
        {/* Animated Background Elements */}
        <div style={backgroundElementsStyle}>
          <div style={{
            position: 'absolute',
            top: '80px',
            left: '80px',
            width: '384px',
            height: '384px',
            background: 'rgba(59, 130, 246, 0.1)',
            borderRadius: '50%',
            filter: 'blur(64px)'
          }} className="animate-pulse"></div>
          <div style={{
            position: 'absolute',
            bottom: '80px',
            right: '80px',
            width: '320px',
            height: '320px',
            background: 'rgba(168, 85, 247, 0.1)',
            borderRadius: '50%',
            filter: 'blur(64px)',
            animationDelay: '2s'
          }} className="animate-pulse"></div>
          <div style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: '256px',
            height: '256px',
            background: 'rgba(99, 102, 241, 0.05)',
            borderRadius: '50%',
            filter: 'blur(64px)',
            animationDelay: '4s'
          }} className="animate-pulse"></div>
        </div>
        
        {/* Grid Pattern Overlay */}
        <div style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(rgba(59,130,246,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(59,130,246,0.03) 1px, transparent 1px)',
          backgroundSize: '64px 64px'
        }}></div>
        
        <div style={{
          position: 'relative',
          zIndex: 10,
          padding: '32px 16px',
          maxWidth: '1536px',
          margin: '0 auto'
        }}>
          {/* Enhanced Header */}
          <div style={{
            marginBottom: '10px',
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            gap: '24px'
          }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{
                fontSize: '32px',
                fontWeight: 'bold',
                color: '#cbd5e1',
                background: 'linear-gradient(to right, #60a5fa, #a855f7, #06b6d4)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                textShadow: '0 25px 50px rgba(0, 0, 0, 0.25)'
              }}>
                Investment Dashboard
              </div>
            </div>
            
            <p style={{
              fontSize: '18px',
              color: '#64748b',
              maxWidth: '768px',
              margin: '0 auto',
              lineHeight: '1.6'
            }}>
              Real-time portfolio tracking with advanced analytics and market insights
            </p>
            
            {lastUpdated && (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  background: 'linear-gradient(to right, rgba(16, 185, 129, 0.2), rgba(5, 150, 105, 0.2))',
                  backdropFilter: 'blur(8px)',
                  color: '#6ee7b7',
                  padding: '12px 24px',
                  borderRadius: '16px',
                  border: '1px solid rgba(16, 185, 129, 0.3)',
                  boxShadow: '0 0 25px rgba(16, 185, 129, 0.1)'
                }}>
                  <div style={{
                    width: '12px',
                    height: '12px',
                    background: '#10b981',
                    borderRadius: '50%',
                    boxShadow: '0 0 12px rgba(16, 185, 129, 0.5)'
                  }} className="animate-pulse"></div>
                  <span style={{ fontWeight: '600' }}>Live Data</span>
                  <span style={{ color: '#86efac' }}>•</span>
                  <span style={{ fontSize: '14px' }}>{new Date(lastUpdated).toLocaleTimeString()}</span>
                </div>
              </div>
            )}
          </div>

          {/* Enhanced Summary Cards */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: '24px',
            marginBottom: '10px'
          }}>
            <SummaryCard 
              label="Total Investment" 
              value={formatCurrency(summary.totalInvestment)}
              icon="💰"
              gradient="from-blue-500 to-blue-700"
            />
            <SummaryCard 
              label="Current Value" 
              value={formatCurrency(summary.totalPresentValue)}
              icon="📈"
              gradient="from-purple-500 to-purple-700"
            />
            <SummaryCard
              label="Total Gain/Loss"
              value={formatCurrency(summary.totalGainLoss)}
              valueClass={getGainLossClass(summary.totalGainLoss)}
              icon={summary.totalGainLoss >= 0 ? "🚀" : "📉"}
              gradient={summary.totalGainLoss >= 0 ? "from-emerald-500 to-emerald-700" : "from-rose-500 to-rose-700"}
            />
            <SummaryCard
              label="Return Percentage"
              value={formatPercentage(summary.totalGainLossPercentage)}
              valueClass={getGainLossClass(summary.totalGainLossPercentage)}
              icon={summary.totalGainLossPercentage >= 0 ? "⭐" : "⚠️"}
              gradient={summary.totalGainLossPercentage >= 0 ? "from-cyan-500 to-cyan-700" : "from-orange-500 to-orange-700"}
            />
          </div>

          {/* Enhanced Sector Breakdown */}
          {summary.sectors && (
            <div style={{ marginBottom: '20px' }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '5px'
              }}>
                <h2 style={{
                  fontSize: '30px',
                  fontWeight: 'bold',
                  background: 'linear-gradient(to right, #fbbf24, #f59e0b)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text'
                }}>
                  🏢 Sector Analysis
                </h2>
                <div style={{
                  fontSize: '14px',
                  color: '#64748b'
                }}>
                  {summary.sectors.length} sectors
                </div>
              </div>
              
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                gap: '24px'
              }}>
                {summary.sectors.map((sector, index) => (
                  <div key={sector.sectorName} style={{ cursor: 'pointer' }}>
                    <div style={{
                      background: 'linear-gradient(135deg, rgba(51, 65, 85, 0.5), rgba(15, 23, 42, 0.5))',
                      backdropFilter: 'blur(8px)',
                      border: '1px solid rgba(51, 65, 85, 0.5)',
                      borderRadius: '24px',
                      padding: '32px',
                      transition: 'all 0.5s',
                      boxShadow: '0 25px 50px rgba(0, 0, 0, 0.15)'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = 'linear-gradient(135deg, rgba(71, 85, 105, 0.5), rgba(51, 65, 85, 0.5))';
                      e.currentTarget.style.transform = 'scale(1.05)';
                      e.currentTarget.style.boxShadow = '0 25px 50px rgba(59, 130, 246, 0.1)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'linear-gradient(135deg, rgba(51, 65, 85, 0.5), rgba(15, 23, 42, 0.5))';
                      e.currentTarget.style.transform = 'scale(1)';
                      e.currentTarget.style.boxShadow = '0 25px 50px rgba(0, 0, 0, 0.15)';
                    }}>
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        marginBottom: '24px'
                      }}>
                        <h3 style={{
                          fontSize: '20px',
                          fontWeight: 'bold',
                          color: 'white',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap'
                        }}>
                          {sector.sectorName}
                        </h3>
                        <div style={{
                          width: '16px',
                          height: '16px',
                          borderRadius: '50%',
                          boxShadow: '0 0 12px rgba(0, 0, 0, 0.5)',
                          background: [
                            'linear-gradient(to right, #60a5fa, #3b82f6)', 
                            'linear-gradient(to right, #a855f7, #9333ea)', 
                            'linear-gradient(to right, #10b981, #059669)', 
                            'linear-gradient(to right, #fbbf24, #f59e0b)', 
                            'linear-gradient(to right, #f43f5e, #e11d48)', 
                            'linear-gradient(to right, #06b6d4, #0891b2)'
                          ][index % 6]
                        }}></div>
                      </div>
                      
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <div style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          padding: '12px',
                          background: 'rgba(51, 65, 85, 0.3)',
                          borderRadius: '12px'
                        }}>
                          <span style={{ color: '#64748b', fontSize: '14px', fontWeight: '500' }}>Investment</span>
                          <span style={{ fontWeight: 'bold', color: 'white' }}>{formatCurrency(sector.totalInvestment)}</span>
                        </div>
                        <div style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          padding: '12px',
                          background: 'rgba(51, 65, 85, 0.3)',
                          borderRadius: '12px'
                        }}>
                          <span style={{ color: '#64748b', fontSize: '14px', fontWeight: '500' }}>Current Value</span>
                          <span style={{ fontWeight: 'bold', color: 'white' }}>{formatCurrency(sector.totalPresentValue)}</span>
                        </div>
                        <div style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          padding: '12px',
                          background: 'rgba(51, 65, 85, 0.3)',
                          borderRadius: '12px'
                        }}>
                          <span style={{ color: '#64748b', fontSize: '14px', fontWeight: '500' }}>Gain/Loss</span>
                          <div style={{ textAlign: 'right' }}>
                            <div style={{
                              fontWeight: 'bold',
                              color: getGainLossClass(sector.totalGainLoss)
                            }}>
                              {formatCurrency(sector.totalGainLoss)}
                            </div>
                            <div style={{
                              fontSize: '12px',
                              color: getGainLossClass(sector.gainLossPercentage)
                            }}>
                              {formatPercentage(sector.gainLossPercentage)}
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      <div style={{
                        marginTop: '24px',
                        paddingTop: '24px',
                        borderTop: '1px solid rgba(51, 65, 85, 0.5)'
                      }}>
                        <div style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between'
                        }}>
                          <p style={{
                            fontSize: '14px',
                            color: '#64748b',
                            display: 'flex',
                            alignItems: 'center'
                          }}>
                            📊 {sector.stocks.length} stock{sector.stocks.length !== 1 && 's'}
                          </p>
                          <div style={{
                            width: '8px',
                            height: '8px',
                            background: '#10b981',
                            borderRadius: '50%'
                          }} className="animate-pulse"></div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Enhanced Portfolio Table */}
          <div style={{
            background: 'linear-gradient(135deg, rgba(51, 65, 85, 0.3), rgba(15, 23, 42, 0.3))',
            backdropFilter: 'blur(16px)',
            border: '1px solid rgba(51, 65, 85, 0.5)',
            boxShadow: '0 25px 50px rgba(0, 0, 0, 0.25)',
            borderRadius: '24px',
            overflow: 'hidden'
          }}>
            <div style={{
              padding: '10px 10px',
              background: 'linear-gradient(to right, rgba(51, 65, 85, 0.5), rgba(71, 85, 105, 0.5))',
              borderBottom: '1px solid rgba(51, 65, 85, 0.5)'
            }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}>
                <h2 style={{
                  fontSize: '32px',
                  fontWeight: 'bold',
                  color: 'orange',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px'
                }}>
                  <span>📋</span>
                  <span>Holdings Portfolio</span>
                </h2>
                <div style={{
                  fontSize: '14px',
                  color: '#64748b'
                }}>
                  {portfolioData.holdings.length} positions
                </div>
              </div>
            </div>
            
            <div style={{ padding: '32px' }}>
              <PortfolioTable holdings={portfolioData.holdings} loading={loading} />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

const SummaryCard = ({ 
  label, 
  value, 
  valueClass, 
  icon, 
  gradient 
}: { 
  label: string; 
  value: string; 
  valueClass?: string; 
  icon?: string;
  gradient?: string;
}) => {
  const defaultGradient = 'from-blue-600 to-purple-600';
  const cardGradient = gradient || defaultGradient;
  
  const gradientMap: { [key: string]: string } = {
    'from-blue-500 to-blue-700': 'linear-gradient(to right, #3b82f6, #1d4ed8)',
    'from-purple-500 to-purple-700': 'linear-gradient(to right, #a855f7, #7c3aed)',
    'from-emerald-500 to-emerald-700': 'linear-gradient(to right, #10b981, #047857)',
    'from-rose-500 to-rose-700': 'linear-gradient(to right, #f43f5e, #be123c)',
    'from-cyan-500 to-cyan-700': 'linear-gradient(to right, #06b6d4, #0e7490)',
    'from-orange-500 to-orange-700': 'linear-gradient(to right, #f97316, #c2410c)',
    'from-blue-600 to-purple-600': 'linear-gradient(to right, #2563eb, #9333ea)'
  };
  
  return (
    <div style={{ cursor: 'pointer' }}>
      <div style={{
        background: 'rgba(255, 255, 255, 0.1)',
        backdropFilter: 'blur(8px)',
        border: '1px solid rgba(255, 255, 255, 0.2)',
        borderRadius: '12px',
        overflow: 'hidden',
        transition: 'all 0.3s'
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = 'rgba(255, 255, 255, 0.15)';
        e.currentTarget.style.transform = 'scale(1.05)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
        e.currentTarget.style.transform = 'scale(1)';
      }}>
        <div style={{
          height: '4px',
          background: gradientMap[cardGradient] || gradientMap[defaultGradient]
        }}></div>
        <div style={{ padding: '24px' }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '8px'
          }}>
            <span style={{ fontSize: '32px' }}>{icon}</span>
            <div style={{
              width: '12px',
              height: '12px',
              borderRadius: '50%',
              background: gradientMap[cardGradient] || gradientMap[defaultGradient]
            }}></div>
          </div>
          <dt style={{
            fontSize: '14px',
            fontWeight: '500',
            color: '#93c5fd',
            marginBottom: '4px'
          }}>{label}</dt>
          <dd style={{
            fontSize: '32px',
            fontWeight: 'bold',
            color: valueClass || 'white'
          }}>
            {value}
          </dd>
        </div>
      </div>
    </div>
  );
};

export default PortfolioDashboard;