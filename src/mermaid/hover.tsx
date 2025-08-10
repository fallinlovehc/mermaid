import React from 'react';

type ChartHoverTooltipProps = {
  visible: boolean;
  position: { x: number; y: number };
  content?: string;
};

/**
 * 图表Hover提示组件 - 显示SVG元素的hover信息
 */
const ChartHoverTooltip: React.FC<ChartHoverTooltipProps> = ({
  visible,
  position,
  content,
}) => {
  if (!visible || !content) return null;

  return (
    <div
      style={{
        position: 'absolute',
        left: position.x + 10,
        top: position.y + 10,
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        color: 'white',
        padding: '8px 12px',
        borderRadius: '4px',
        fontSize: '12px',
        pointerEvents: 'none',
        zIndex: 200,
        maxWidth: '200px',
        boxShadow: '0 2px 10px rgba(0, 0, 0, 0.2)',
      }}
    >
      {content}
    </div>
  );
};

export default ChartHoverTooltip;