import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import * as Chart from 'echarts';
import { _debounce } from '@/utils';

export interface G2ChartProps {
  style?: React.CSSProperties;
}

export interface G2ChartProviderMembers {
  getChartRef: () => Chart.EChartsType | null;
}

export const G2Chart = forwardRef<G2ChartProviderMembers, G2ChartProps>((props: G2ChartProps, ref) => {
  const elementRef = useRef<HTMLDivElement>(null);
  const chart = useRef<Chart.EChartsType>(null);

  useImperativeHandle(ref, () => ({
    getChartRef: () => chart.current,
  }));

  const onResize = _debounce(() => {
    chart.current?.resize();
  }, 30);

  useEffect(() => {
    if (!chart.current && elementRef.current) {
      chart.current = Chart.init(elementRef.current, {
        width: 'auto',
        height: 'auto',
      });
    }
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      if (chart.current) {
        chart.current.dispose();
        chart.current = null;
      }
    };
  }, []);

  return <div ref={elementRef} style={props.style || { height: '100%', width: '100%', fontSize: 0 }}></div>;
});
