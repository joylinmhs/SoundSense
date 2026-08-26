import React from 'react';
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

const Audiogram = ({ leftEar, rightEar }) => {
  const frequencies = ['250', '500', '1000', '2000', '4000', '8000'];

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: {
        reverse: true, // Lower threshold is better, higher dB HL means worse hearing
        min: -10,
        max: 100,
        grid: { color: '#e2e8f0', lineWidth: 1 },
        ticks: { color: '#64748b' },
        title: { display: true, text: 'Hearing Level (dB HL)', font: { size: 14 }, color: '#1f2937' }
      },
      x: {
        grid: { color: '#e2e8f0', lineWidth: 1 },
        ticks: { color: '#64748b' },
        title: { display: true, text: 'Frequency (Hz)', font: { size: 14 }, color: '#1f2937' }
      }
    },
    plugins: {
      legend: { position: 'bottom', labels: { usePointStyle: true, padding: 20, color: '#1f2937' } }
    },
    elements: {
      line: { tension: 0.3, borderWidth: 3 }, // smooth curves, thicker lines
      point: { radius: 5, hoverRadius: 8 }
    }
  };

  const data = {
    labels: frequencies,
    datasets: [
      {
        label: 'Left Ear (X)',
        data: leftEar,
        borderColor: '#2563eb', // primary blue
        backgroundColor: '#2563eb',
        pointStyle: 'crossRot',
        pointRadius: 6,
      },
      {
        label: 'Right Ear (O)',
        data: rightEar,
        borderColor: '#dc2626', // danger red
        backgroundColor: '#dc2626',
        pointStyle: 'circle',
      }
    ],
  };

  return <div style={{ height: '100%', minHeight: '300px' }}><Line options={options} data={data} /></div>;
};

export default Audiogram;
