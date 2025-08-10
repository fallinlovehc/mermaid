import { useRef, useEffect, useCallback, useState } from 'react';
import * as d3 from 'd3';
import { Selection } from 'd3';
import mermaid from 'mermaid';
import ChartToolbar from './toolbar'; // 导入工具栏组件
import ChartHoverTooltip from './hover'; // 导入Hover提示组件

type D3ChartProps = {
  width?: number | string;
  height?: number | string;
};

const centerNumber = 4;

const D3Chart = ({ width = '100%', height = '100%' }: D3ChartProps) => {
  // 核心状态与引用
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<Selection<SVGSVGElement, unknown, null, undefined> | null>(null);
  const zoomRef = useRef<d3.ZoomBehavior<SVGSVGElement, unknown> | null>(null);
  const [currentScale, setCurrentScale] = useState(0.5);
  const [svgContent, setSvgContent] = useState('');
  const [hoverState, setHoverState] = useState({
    visible: false,
    position: { x: 0, y: 0 },
    content: '',
  });

  // mermaid配置与数据
  const code = `
    sequenceDiagram
    participant ValidateAndSaveOrderNode
    participant DrugImportBOService
    ValidateAndSaveOrderNode->>ValidateAndSaveOrderNode: 基础参数校验
    note over ValidateAndSaveOrderNode: 校验入库日期、数量、价格等
    ValidateAndSaveOrderNode->>ValidateAndSaveOrderNode: 业务规则校验
    note over ValidateAndSaveOrderNode: 校验发票号码唯一性等
    ValidateAndSaveOrderNode->>DrugImportBOService: save_drug_import
    note over DrugImportBOService: 保存入库单据
  `
  const theme = 'default';

  // 初始化mermaid
  mermaid.initialize({
    startOnLoad: false,
    securityLevel: 'loose',
    theme: theme,
    sequence: {
      showSequenceNumbers: false,
      actorFontSize: 14,
      messageFontSize: 12,
      mirrorActors: true,
      noteMargin: 10,
      noteFontSize: 12,
    },
  });

  // 工具栏事件处理
  const handleCenter = useCallback(() => {
    if (!svgRef.current || !zoomRef.current || !containerRef.current) return;
    
    const container = containerRef.current;
    const rect = container.getBoundingClientRect();
    const svgWidth = rect.width;
    const svgHeight = rect.height;
    
    const translateX = svgWidth / centerNumber;
    const translateY = svgHeight / centerNumber;
    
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

  const handleZoomIn = useCallback(() => {
    if (!svgRef.current || !zoomRef.current) return;
    
    const newScale = Math.min(currentScale + 0.2, 10);
    if (newScale !== currentScale) {
      setCurrentScale(newScale);
      svgRef.current.transition()
        .duration(200)
        .call(zoomRef.current.scaleBy, newScale / currentScale);
    }
  }, [currentScale]);

  const handleZoomOut = useCallback(() => {
    if (!svgRef.current || !zoomRef.current) return;
    
    const newScale = Math.max(currentScale - 0.2, 0.1);
    if (newScale !== currentScale) {
      setCurrentScale(newScale);
      svgRef.current.transition()
        .duration(200)
        .call(zoomRef.current.scaleBy, newScale / currentScale);
    }
  }, [currentScale]);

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

  // Hover事件处理
  const handleSvgHoverEvents = useCallback((svgNode: SVGSVGElement) => {
    // 鼠标进入元素
    svgNode.addEventListener('mouseover', (e) => {
      const target = e.target as SVGElement;
      const participant = target.closest('.actor');
      const message = target.closest('.messageText');
      const note = target.closest('.noteText');

      let content = '';
      if (participant) {
        content = `参与者: ${participant.textContent?.trim() || '未知'}`;
      } else if (message) {
        const textEl = message.nextElementSibling as SVGElement;
        content = `消息: ${textEl?.textContent?.trim() || '未知'}`;
      } else if (note) {
        content = `备注: ${note.textContent?.trim() || '未知'}`;
      }

      if (content) {
        setHoverState({
          visible: true,
          position: { x: e.clientX, y: e.clientY },
          content,
        });
      }
    });

    // 鼠标离开元素
    svgNode.addEventListener('mouseout', (e) => {
      const target = e.target as SVGElement;
      if (target.closest('.actor, .messageLine0, .messageLine1, .note')) {
        setHoverState(prev => ({ ...prev, visible: false }));
      }
    });

    // 鼠标移动
    svgNode.addEventListener('mousemove', (e) => {
      if (hoverState.visible) {
        setHoverState(prev => ({
          ...prev,
          position: { x: e.clientX, y: e.clientY },
        }));
      }
    });

    // 清理函数
    return () => {
      svgNode.removeEventListener('mouseover', () => {});
      svgNode.removeEventListener('mouseout', () => {});
      svgNode.removeEventListener('mousemove', () => {});
    };
  }, [hoverState.visible]);

  // 核心渲染逻辑
  const handleRender = useCallback(async () => {
    if (!containerRef.current || !code) return;

    const tempContainer = document.createElement('div');
    tempContainer.style.display = 'none';
    document.body.appendChild(tempContainer);

    try {
      const renderResult = await mermaid.render(
        `seq-diag-${Date.now()}`,
        code,
        containerRef.current,
      );
      setSvgContent(renderResult.svg);

      // 渲染SVG
      containerRef.current.innerHTML = '';
      const svg: Selection<SVGSVGElement, unknown, null, undefined> = d3.select(containerRef.current)
        .append('svg')
        .attr('width', width)
        .attr('height', height)
        .style('overflow', 'hidden')
        .style('border', '1px solid #ddd');

      const g = svg.append('g').attr('class', 'zoom-container');
      g.html(renderResult.svg);

      // 初始化缩放
      const zoom = d3.zoom<SVGSVGElement, unknown>()
        .scaleExtent([0.1, 10])
        .on('zoom', (event) => {
          setCurrentScale(event.transform.k);
          g.attr('transform', event.transform);
        });

      svgRef.current = svg;
      zoomRef.current = zoom;

      // 初始定位
      const container = containerRef.current;
      const rect = container.getBoundingClientRect();
      const translateX = rect.width / centerNumber;
      const translateY = rect.height / centerNumber;
      svg.call(zoom)
        .call(zoom.transform, d3.zoomIdentity
          .translate(translateX, translateY)
          .scale(0.5)
        );

      // 绑定hover事件
      const svgNode = svg.node();
      if (svgNode) {
        handleSvgHoverEvents(svgNode);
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
    };
  }, [code, width, height, handleSvgHoverEvents]);

  useEffect(() => {
    handleRender();
  }, [handleRender]);

  return (
    <div
      style={{
        width: width,
        height: height,
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* SVG容器 */}
      <div
        ref={containerRef}
        style={{ width: '100%', height: '100%' }}
      />
      
      {/* 引入抽离的组件 */}
      <ChartHoverTooltip
        visible={hoverState.visible}
        position={hoverState.position}
        content={hoverState.content}
      />
      
      <ChartToolbar
        onCenter={handleCenter}
        onZoomIn={handleZoomIn}
        onZoomOut={handleZoomOut}
        onDownload={handleDownload}
      />
    </div>
  );
};

export default D3Chart;