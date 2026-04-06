import { useRef, useCallback } from 'react';

interface ResizerProps {
  onResize: (width: number) => void;
}

export default function Resizer({ onResize }: ResizerProps) {
  const dragging = useRef(false);
  const startX = useRef(0);
  const startW = useRef(0);

  const onMouseDown = useCallback(
    (e: React.MouseEvent) => {
      dragging.current = true;
      startX.current = e.clientX;
      startW.current = (document.getElementById('out-side') as HTMLElement).offsetWidth;
      (document.getElementById('resizer') as HTMLElement).classList.add('active');
      document.body.style.cursor = 'col-resize';
      document.body.style.userSelect = 'none';

      function onMove(ev: MouseEvent) {
        if (!dragging.current) return;
        const newW = Math.max(240, Math.min(700, startW.current + startX.current - ev.clientX));
        onResize(newW);
      }

      function onUp() {
        dragging.current = false;
        (document.getElementById('resizer') as HTMLElement).classList.remove('active');
        document.body.style.cursor = '';
        document.body.style.userSelect = '';
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
      }

      window.addEventListener('mousemove', onMove);
      window.addEventListener('mouseup', onUp);
    },
    [onResize]
  );

  return <div id="resizer" onMouseDown={onMouseDown} />;
}
