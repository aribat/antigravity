import { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, ExternalLink, X, TrendingUp } from 'lucide-react';
import './index.css';

const API_BASE_URL = 'http://localhost:8000/api';

function App() {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchNews();
  }, []);

  const fetchNews = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE_URL}/news`);
      setNews(response.data);
      setError(null);
    } catch (err) {
      console.error('Error fetching news:', err);
      setError('Failed to load the daily report. Please ensure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  const handleArticleClick = async (articleId) => {
    try {
      setDetailLoading(true);
      // Pre-fill with what we know
      const basicArticle = news.find(n => n.id === articleId);
      setSelectedArticle(basicArticle);
      
      const response = await axios.get(`${API_BASE_URL}/news/${articleId}`);
      setSelectedArticle(response.data); // Update with full details (including summary)
    } catch (err) {
      console.error('Error fetching article details:', err);
    } finally {
      setDetailLoading(false);
    }
  };

  const closeDetail = () => {
    setSelectedArticle(null);
  };

  // Format today's date
  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  return (
    <div className="app-container">
      <header className="header">
        <div className="header-title">
          <div className="header-date">{today}</div>
          <h1>The Big Tech Report</h1>
        </div>
        <div>
           <TrendingUp className="text-secondary" style={{ color: 'var(--text-secondary)' }} size={24} />
        </div>
      </header>

      {error && (
        <div style={{ color: '#ef4444', padding: '1rem', backgroundColor: 'rgba(239, 68, 68, 0.1)', borderRadius: '8px', marginBottom: '2rem' }}>
          {error}
        </div>
      )}

      {loading ? (
        <div className="loader-container">
          <div className="spinner"></div>
          <p>Compiling today's top stories...</p>
        </div>
      ) : (
        <motion.div 
          className="news-grid"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ staggerChildren: 0.1 }}
        >
          {news.length === 0 && !error ? (
             <p>No major tech news found today yet. Check back later.</p>
          ) : (
             news.map((item, index) => (
              <motion.div
                key={item.id}
                className="article-card"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.05 }}
                onClick={() => handleArticleClick(item.id)}
              >
                <div className="card-meta">
                  <span>{item.source}</span>
                  <span>{new Date(item.published).toLocaleDateString()}</span>
                </div>
                
                <div className="company-tags">
                  {item.companies_mentioned.map(company => (
                    <span key={company} className="company-tag">{company}</span>
                  ))}
                </div>
                
                <h2 className="card-title">{item.title}</h2>
                <p className="card-snippet">{item.snippet}</p>
                
                <div className="read-more">
                   Dive Deeper <Sparkles size={16} />
                </div>
              </motion.div>
            ))
          )}
        </motion.div>
      )}

      {/* Dive Deeper Modal */}
      <AnimatePresence>
        {selectedArticle && (
          <motion.div 
            className="modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeDetail}
          >
            <motion.div 
              className="modal-content"
              initial={{ opacity: 0, y: 50, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="modal-header">
                <div>
                  <div className="company-tags" style={{ marginBottom: '0.5rem' }}>
                    {selectedArticle.companies_mentioned.map(company => (
                      <span key={company} className="company-tag">{company}</span>
                    ))}
                  </div>
                  <h2 style={{ fontSize: '1.8rem' }}>{selectedArticle.title}</h2>
                  <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '0.5rem' }}>
                    {selectedArticle.source} • {new Date(selectedArticle.published).toLocaleDateString()}
                  </div>
                </div>
                <button className="close-btn" onClick={closeDetail}>
                  <X size={24} />
                </button>
              </div>
              
              <div className="modal-body">
                <p style={{ fontSize: '1.1rem', color: 'var(--text-secondary)' }}>
                  {selectedArticle.snippet}
                </p>
                
                <div className="summary-bullets">
                  <h4><Sparkles size={20} /> AI Analyst Summary</h4>
                  {detailLoading || !selectedArticle.full_summary ? (
                    <div style={{ padding: '1rem 0', display: 'flex', alignItems: 'center', gap: '1rem', color: 'var(--text-secondary)' }}>
                       <div className="spinner" style={{ width: '20px', height: '20px', borderWidth: '2px' }}></div>
                       Synthesizing core points...
                    </div>
                  ) : (
                    <ul dangerouslySetInnerHTML={{ __html: selectedArticle.full_summary.replace(/- ([^\n]+)/g, '<li>$1</li>').replace(/\n/g, '') }} />
                  )}
                </div>
                
                <a href={selectedArticle.link} target="_blank" rel="noopener noreferrer" className="external-link">
                  Read Full Article on {selectedArticle.source} <ExternalLink size={18} />
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
