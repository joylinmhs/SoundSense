import React from 'react';
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

// Custom plugin to draw shaded zones in chart background
const zonePlugin = {
  id: 'zonePlugin',
  beforeDraw: (chart) => {
    const { ctx, chartArea: { top, bottom, left, right }, scales: { y } } = chart;
    const drawZone = (min, max, color) => {
      // chart values are reversed (min=-10 is top, max=100 is bottom)
      const yMinPx = y.getPixelForValue(Math.min(max, y.max));
      const yMaxPx = y.getPixelForValue(Math.max(min, y.min));
      ctx.fillStyle = color;
      ctx.fillRect(left, yMaxPx, right - left, yMinPx - yMaxPx);
    };
    
    // Draw zones
    drawZone(-10, 25, 'rgba(16, 185, 129, 0.08)'); // Green (0-25)
    drawZone(25, 40, 'rgba(245, 158, 11, 0.08)'); // Yellow (25-40)

    // Draw reference line at 25
    const lineY = y.getPixelForValue(25);
    ctx.beginPath();
    ctx.moveTo(left, lineY);
    ctx.lineTo(right, lineY);
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.stroke();
    ctx.setLineDash([]);
    
    ctx.fillStyle = '#10b981';
    ctx.font = '12px Inter';
    ctx.fillText('Normal hearing threshold', left + 10, lineY - 10);
  }
};

const TrendChart = ({ results }) => {
  const sortedResults = [...results].sort((a, b) => new Date(a.date) - new Date(b.date));
  
  const trendData = sortedResults.map(t => ({
    date: new Date(t.date).toLocaleDateString(),
    left: t.avgLeft || 0,
    right: t.avgRight || 0
  }));

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: {
        reverse: true, // Lower is better
        min: -10,
        max: 100,
        grid: { color: '#e2e8f0' },
        ticks: { color: '#64748b' },
        title: {
          display: true,
          text: 'Average Hearing Level (dB)',
          color: '#1f2937'
        }
      },
      x: {
        grid: { display: false },
        ticks: { color: '#64748b' }
      }
    },
    plugins: {
      legend: {
        position: 'top',
        labels: { color: '#1f2937', usePointStyle: true }
      },
      tooltip: {
        callbacks: {
          label: (context) => `${context.dataset.label}: ${context.parsed.y.toFixed(1)} dB`
        }
      }
    },
    elements: {
      line: { tension: 0.4, borderWidth: 3 },
      point: { radius: 6, hoverRadius: 9, borderWidth: 2 }
    }
  };

  const data = {
    labels: trendData.map(d => d.date),
    datasets: [
      {
        label: 'Left Ear',
        data: trendData.map(d => d.left),
        borderColor: '#3b82f6', // blue
        backgroundColor: '#3b82f6',
        pointBorderColor: '#3b82f6',
        pointBackgroundColor: 'white',
        fill: false,
      },
      {
        label: 'Right Ear',
        data: trendData.map(d => d.right),
        borderColor: '#ef4444', // red
        backgroundColor: '#ef4444',
        pointBorderColor: '#ef4444',
        pointBackgroundColor: 'white',
        fill: false,
      }
    ],
  };

  return <div style={{ height: '100%', minHeight: '300px' }}><Line options={options} data={data} plugins={[zonePlugin]} /></div>;
};

export default TrendChart;
