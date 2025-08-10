import { useRef, useEffect, useCallback, useState } from 'react';
import * as d3 from 'd3';
import { Selection } from 'd3';
import mermaid from 'mermaid';

// 新增：悬浮提示组件
const HoverTooltip = ({
  visible,
  position,
  content
}: {
  visible: boolean;
  position: { x: number; y: number };
  content?: string;
}) => {
  if (!visible || !content) return null;

  return (
    <div
      style={{
        position: 'absolute',
        left: position.x + 10, // 偏移避免遮挡鼠标
        top: position.y + 10,
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        color: 'white',
        padding: '8px 12px',
        borderRadius: '4px',
        fontSize: '12px',
        pointerEvents: 'none', // 避免干扰鼠标事件
        zIndex: 200, // 确保在工具栏上方
        maxWidth: '200px',
        boxShadow: '0 2px 10px rgba(0, 0, 0, 0.2)'
      }}
    >
      {content}
    </div>
  );
};

type D3ChartProps = {
  width?: number | string;
  height?: number | string;
};

const centerNumber = 4;

const D3Chart = ({ width = '100%', height = '100%' }: D3ChartProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<Selection<SVGSVGElement, unknown, null, undefined> | null>(null);
  const zoomRef = useRef<d3.ZoomBehavior<SVGSVGElement, unknown> | null>(null);
  const [currentScale, setCurrentScale] = useState(0.5);
  const [svgContent, setSvgContent] = useState('');
  
  // 新增：hover状态管理
  const [hoverState, setHoverState] = useState({
    visible: false,
    position: { x: 0, y: 0 },
    content: ''
  });

  const code = "sequenceDiagram\nparticipant ValidateAndSaveOrderNode\nparticipant DrugImportBOService\nValidateAndSaveOrderNode->>ValidateAndSaveOrderNode: 基础参数校验\nnote over ValidateAndSaveOrderNode: 校验入库日期、数量、价格等\nValidateAndSaveOrderNode->>ValidateAndSaveOrderNode: 业务规则校验\nnote over ValidateAndSaveOrderNode: 校验发票号码唯一性等\nValidateAndSaveOrderNode->>DrugImportBOService: save_drug_import\nnote over DrugImportBOService: 保存入库单据";
  const theme = 'default';

  // 初始化mermaid配置
  mermaid.initialize({
    startOnLoad: false,
    securityLevel: 'loose',
    theme: theme,
    sequence: {
      showSequenceNumbers: false,
      actorFontSize: 14,
      messageFontSize: 12,
      mirrorActors: true,
    },
  });

  // 居中图表
  const handleCenter = useCallback(() => {
    if (!svgRef.current || !zoomRef.current || !containerRef.current) return;
    
    const container = containerRef.current;
    const rect = container.getBoundingClientRect();
    const svgWidth = rect.width;
    const svgHeight = rect.height;
    
    const translateX = svgWidth / centerNumber;
    const translateY = svgHeight / centerNumber;
    
    // 重置为0.5倍缩放并居中
    setCurrentScale(0.5);
    svgRef.current.transition()
      .duration(300)
      .call(
        zoomRef.current.transform,
        d3.zoomIdentity
          .translate(translateX, translateY)
          .scale(0.5)
      );
  }, []);

  // 放大图表
  const handleZoomIn = useCallback(() => {
    if (!svgRef.current || !zoomRef.current) return;
    
    const newScale = Math.min(currentScale + 0.2, 10);
    if (newScale !== currentScale) {
      setCurrentScale(newScale);
      svgRef.current.transition()
        .duration(200)
        .call(
          zoomRef.current.scaleBy,
          newScale / currentScale
        );
    }
  }, [currentScale]);

  // 缩小图表
  const handleZoomOut = useCallback(() => {
    if (!svgRef.current || !zoomRef.current) return;
    
    const newScale = Math.max(currentScale - 0.2, 0.1);
    if (newScale !== currentScale) {
      setCurrentScale(newScale);
      svgRef.current.transition()
        .duration(200)
        .call(
          zoomRef.current.scaleBy,
          newScale / currentScale
        );
    }
  }, [currentScale]);

  // 下载SVG
  const handleDownload = useCallback(() => {
    if (!svgContent) return;
    
    const blob = new Blob([svgContent], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sequence-diagram.svg';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [svgContent]);

  // 渲染方法
  const handleRender = useCallback(async () => {
    if (!containerRef.current || !code) return;

    const tempContainer = document.createElement('div');
    tempContainer.style.display = 'none';
    document.body.appendChild(tempContainer);

    try {
      const renderResult = await mermaid.render(
        `seq-diag-${Date.now()}`,
        code,
        tempContainer,
      );

      setSvgContent(renderResult.svg);
      containerRef.current.innerHTML = '';

      // 创建SVG元素
      const svg: Selection<SVGSVGElement, unknown, null, undefined> = d3.select(containerRef.current)
        .append('svg')
        .attr('width', width)
        .attr('height', height)
        .style('overflow', 'hidden')
        .style('border', '1px solid #ddd');

      // 创建缩放容器层
      const g = svg.append('g').attr('class', 'zoom-container');
      g.html(renderResult.svg);

      // 定义缩放行为
      const zoom = d3.zoom<SVGSVGElement, unknown>()
        .scaleExtent([0.1, 10])
        .on('zoom', (event) => {
          setCurrentScale(event.transform.k);
          g.attr('transform', event.transform);
        });

      // 存储引用
      svgRef.current = svg;
      zoomRef.current = zoom;

      // 计算容器尺寸和居中偏移
      const container = containerRef.current;
      const rect = container.getBoundingClientRect();
      const svgWidth = rect.width;
      const svgHeight = rect.height;
      const translateX = svgWidth / centerNumber;
      const translateY = svgHeight / centerNumber;

      // 应用初始缩放和居中
      svg.call(zoom)
        .call(zoom.transform, d3.zoomIdentity
          .translate(translateX, translateY)
          .scale(0.5)
        );

      // 新增：绑定SVG元素hover事件
      const svgNode = svg.node();
      if (svgNode) {
        // 鼠标进入元素时显示提示
        svgNode.addEventListener('mouseover', (e) => {
          const target = e.target as SVGElement;
          
          // 识别参与者元素（mermaid生成的参与者通常有特定类名）
          const participant = target.closest('.actor');
          // 识别消息线元素
          const message = target.closest('.messageLine0, .messageLine1');
          // 识别备注元素
          const note = target.closest('.note');

          let content = '';
          if (participant) {
            // 获取参与者名称
            const name = participant.textContent?.trim() || '未知参与者';
            content = `参与者: ${name}`;
          } else if (message) {
            // 获取消息文本
            const textEl = message.nextElementSibling as SVGElement;
            const messageText = textEl?.textContent?.trim() || '未知消息';
            content = `消息: ${messageText}`;
          } else if (note) {
            // 获取备注内容
            const noteText = note.textContent?.trim() || '未知备注';
            content = `备注: ${noteText}`;
          }

          if (content) {
            setHoverState({
              visible: true,
              position: { x: e.clientX, y: e.clientY },
              content
            });
          }
        });

        // 鼠标离开元素时隐藏提示
        svgNode.addEventListener('mouseout', (e) => {
          const target = e.target as SVGElement;
          if (target.closest('.actor, .messageLine0, .messageLine1, .note')) {
            setHoverState(prev => ({ ...prev, visible: false }));
          }
        });

        // 鼠标移动时更新提示位置
        svgNode.addEventListener('mousemove', (e) => {
          if (hoverState.visible) {
            setHoverState(prev => ({
              ...prev,
              position: { x: e.clientX, y: e.clientY }
            }));
          }
        });
      }

    } catch (error) {
      console.error('渲染图表失败:', error);
    } finally {
      document.body.removeChild(tempContainer);
    }

    return () => {
      if (containerRef.current) {
        containerRef.current.innerHTML = '';
      }
      // 清理事件监听
      const svgNode = svgRef.current?.node();
      if (svgNode) {
        svgNode.removeEventListener('mouseover', () => {});
        svgNode.removeEventListener('mouseout', () => {});
        svgNode.removeEventListener('mousemove', () => {});
      }
    };

  }, [code, width, height]);

  useEffect(() => {
    handleRender();
  }, [handleRender]);

  return (
    <div
      style={{
        width: width,
        height: height,
        position: 'relative', // 为工具栏和提示框提供定位上下文
        overflow: 'hidden'
      }}
    >
      <div
        ref={containerRef}
        style={{
          width: '100%',
          height: '100%'
        }}
      />
      
      {/* 新增：悬浮提示框 */}
      <HoverTooltip
        visible={hoverState.visible}
        position={hoverState.position}
        content={hoverState.content}
      />
      
      {/* 左下角工具栏 */}
      <div style={{
        position: 'absolute',
        bottom: '20px',
        left: '20px',
        display: 'flex',
        flexDirection:'column',
        gap: '8px',
        backgroundColor: 'white',
        borderRadius: '4px',
        padding: '6px',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
        zIndex: 100 // 确保在图表上方
      }}>
        <button
          onClick={handleCenter}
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
            justifyContent: 'center'
          }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="12" y1="8" x2="12" y2="16"></line>
            <line x1="8" y1="12" x2="16" y2="12"></line>
          </svg>
        </button>
        
        <button
          onClick={handleZoomIn}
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
            justifyContent: 'center'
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
          onClick={handleZoomOut}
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
            justifyContent: 'center'
          }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            <line x1="8" y1="11" x2="14" y2="11"></line>
          </svg>
        </button>
        
        <button
          onClick={handleDownload}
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
            justifyContent: 'center'
          }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
            <polyline points="7 10 12 15 17 10"></polyline>
            <line x1="12" y1="15" x2="12" y2="3"></line>
          </svg>
        </button>
      </div>
    </div>
  );
};

export default D3Chart;