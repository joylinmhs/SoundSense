import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import Audiogram from '../Charts/Audiogram';
import Card from '../UI/Card';
import Badge from '../UI/Badge';
import Button from '../UI/Button';

const Report = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isDownloading, setIsDownloading] = useState(false);
  const result = location.state?.result;

  if (!result) {
    return (
      <div style={{ textAlign: 'center', marginTop: '50px' }}>
        <h2>Report not found</h2>
        <Button onClick={() => navigate('/dashboard')}>Go to Dashboard</Button>
      </div>
    );
  }

  const handleDownload = async () => {
    setIsDownloading(true);
    const element = document.getElementById('report-content');
    
    try {
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff'
      });
      
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgProps = pdf.getImageProperties(imgData);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
      
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`Hearing_Report_${new Date().toLocaleDateString()}.pdf`);
    } catch (error) {
      console.error('Download failed:', error);
      alert('Failed to generate PDF. Please try again.');
    } finally {
      setIsDownloading(false);
    }
  };

  const { leftEar, rightEar, riskScore, riskReason, avgLeft, avgRight } = result;
  const frequencies = ['250', '500', '1k', '2k', '4k', '8k'];

  const getCellColor = (val) => {
    if (val <= 25) return '#dcfce7'; // green
    if (val <= 40) return '#fef3c7'; // yellow
    return '#fee2e2'; // red
  };

  const getCellTextColor = (val) => {
    if (val <= 25) return '#166534';
    if (val <= 40) return '#92400e';
    return '#991b1b';
  };

  return (
    <div className="report-container" style={{ maxWidth: '900px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h2 style={{ margin: 0 }}>Report Details</h2>
          <p style={{ margin: '4px 0 0', color: 'var(--text-secondary)' }}>{new Date(result.date).toLocaleString()}</p>
        </div>
        <Button 
          variant="primary" 
          className="no-print" 
          onClick={handleDownload} 
          disabled={isDownloading}
          style={{ padding: '8px 16px', boxShadow: '0 4px 10px rgba(37,99,235,0.2)' }}
        >
          {isDownloading ? 'Generating PDF...' : 'Download PDF'}
        </Button>
      </div>

      <Card id="report-content" style={{ padding: '32px', marginBottom: '32px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '32px', marginBottom: '40px' }}>
          <div>
            <h3 style={{ borderBottom: '1px solid var(--card-border)', paddingBottom: '8px', marginBottom: '16px' }}>Summary</h3>
            <div style={{ marginBottom: '16px' }}>
              <Badge level={riskScore} />
            </div>
            <p style={{ color: 'var(--text-secondary)' }}>{riskReason || 'Analysis complete.'}</p>

            <h4 style={{ marginTop: '24px', marginBottom: '12px' }}>Average Hearing Level</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', fontSize: '0.875rem' }}>
                  <span>Left Ear</span>
                  <span style={{ fontWeight: 600 }}>{avgLeft.toFixed(1)} dB</span>
                </div>
                <div style={{ width: '100%', height: '8px', background: '#e5e7eb', borderRadius: '4px' }}>
                  <div style={{ width: `${Math.min(100, Math.max(0, avgLeft))}%`, height: '100%', background: '#3b82f6', borderRadius: '4px' }}></div>
                </div>
              </div>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', fontSize: '0.875rem' }}>
                  <span>Right Ear</span>
                  <span style={{ fontWeight: 600 }}>{avgRight.toFixed(1)} dB</span>
                </div>
                <div style={{ width: '100%', height: '8px', background: '#e5e7eb', borderRadius: '4px' }}>
                  <div style={{ width: `${Math.min(100, Math.max(0, avgRight))}%`, height: '100%', background: '#ef4444', borderRadius: '4px' }}></div>
                </div>
              </div>
            </div>
          </div>

          <div>
            <h3 style={{ borderBottom: '1px solid var(--card-border)', paddingBottom: '8px', marginBottom: '16px' }}>Frequency Grid</h3>
            
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '12px' }}>
              <span style={{ width: '60px', fontWeight: 600, fontSize: '0.875rem' }}>Left</span>
              <div style={{ flex: 1, display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '8px', textAlign: 'center' }}>
                {frequencies.map(f => <div key={f} style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{f}</div>)}
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '16px' }}>
              <span style={{ width: '60px' }}></span>
              <div style={{ flex: 1, display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '8px', textAlign: 'center' }}>
                {leftEar.map((val, i) => (
                  <div key={i} style={{ background: getCellColor(val), color: getCellTextColor(val), padding: '8px 4px', borderRadius: '6px', fontWeight: 600, fontSize: '0.875rem' }}>{val}</div>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '12px', marginTop: '24px' }}>
              <span style={{ width: '60px', fontWeight: 600, fontSize: '0.875rem' }}>Right</span>
              <div style={{ flex: 1, display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '8px', textAlign: 'center' }}>
                {frequencies.map(f => <div key={f} style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{f}</div>)}
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <span style={{ width: '60px' }}></span>
              <div style={{ flex: 1, display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '8px', textAlign: 'center' }}>
                {rightEar.map((val, i) => (
                  <div key={i} style={{ background: getCellColor(val), color: getCellTextColor(val), padding: '8px 4px', borderRadius: '6px', fontWeight: 600, fontSize: '0.875rem' }}>{val}</div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div style={{ padding: '24px', background: '#f8fafc', borderRadius: '12px', border: '1px solid var(--card-border)' }}>
          <h3 style={{ marginBottom: '16px' }}>Audiogram</h3>
          <div style={{ height: '400px' }}>
            <Audiogram leftEar={leftEar} rightEar={rightEar} />
          </div>
        </div>
      </Card>
    </div>
  );
};

export default Report;
