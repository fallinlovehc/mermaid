import React from 'react';

type ChartToolbarProps = {
  onCenter: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onDownload: () => void;
};

/**
 * 图表工具栏组件 - 包含居中、放大、缩小、下载功能
 */
const ChartToolbar: React.FC<ChartToolbarProps> = ({
  onCenter,
  onZoomIn,
  onZoomOut,
  onDownload,
}) => {
  return (
    <div style={{
      position: 'absolute',
      bottom: '20px',
      left: '20px',
      display: 'flex',
      flexDirection: 'column',
      gap: '8px',
      backgroundColor: 'white',
      borderRadius: '4px',
      padding: '6px',
      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
      zIndex: 100,
    }}>
      <button
        onClick={onCenter}
        title="居中显示"
        style={{
          width: '32px',
          height: '32px',
          borderRadius: '4px',
          border: 'none',
          backgroundColor: '#f0f0f0',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="10"></circle>
          <line x1="12" y1="8" x2="12" y2="16"></line>
          <line x1="8" y1="12" x2="16" y2="12"></line>
        </svg>
      </button>
      
      <button
        onClick={onZoomIn}
        title="放大"
        style={{
          width: '32px',
          height: '32px',
          borderRadius: '4px',
          border: 'none',
          backgroundColor: '#f0f0f0',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="11" cy="11" r="8"></circle>
          <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          <line x1="11" y1="8" x2="11" y2="14"></line>
          <line x1="8" y1="11" x2="14" y2="11"></line>
        </svg>
      </button>
      
      <button
        onClick={onZoomOut}
        title="缩小"
        style={{
          width: '32px',
          height: '32px',
          borderRadius: '4px',
          border: 'none',
          backgroundColor: '#f0f0f0',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="11" cy="11" r="8"></circle>
          <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          <line x1="8" y1="11" x2="14" y2="11"></line>
        </svg>
      </button>
      
      <button
        onClick={onDownload}
        title="下载SVG"
        style={{
          width: '32px',
          height: '32px',
          borderRadius: '4px',
          border: 'none',
          backgroundColor: '#f0f0f0',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
          <polyline points="7 10 12 15 17 10"></polyline>
          <line x1="12" y1="15" x2="12" y2="3"></line>
        </svg>
      </button>
    </div>
  );
};

export default ChartToolbar;