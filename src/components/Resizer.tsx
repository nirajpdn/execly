import { useRef, useCallback } from 'react';

interface ResizerProps {
  dir: 'lr' | 'tb';
  onResize: (size: number) => void;
}

export default function Resizer({ dir, onResize }: ResizerProps) {
  const dragging = useRef(false);
  const startPos = useRef(0);
  const startSize = useRef(0);

  const onMouseDown = useCallback(
    (e: React.MouseEvent) => {
      dragging.current = true;
      const outEl = document.getElementById('out-side') as HTMLElement;
      const resizerEl = document.getElementById('resizer') as HTMLElement;

      if (dir === 'lr') {
        startPos.current = e.clientX;
        startSize.current = outEl.offsetWidth;
        document.body.style.cursor = 'col-resize';
      } else {
        startPos.current = e.clientY;
        startSize.current = outEl.offsetHeight;
        document.body.style.cursor = 'row-resize';
      }

      resizerEl.classList.add('active');
      document.body.style.userSelect = 'none';

      function onMove(ev: MouseEvent) {
        if (!dragging.current) return;
        if (dir === 'lr') {
          const newW = Math.max(
            240,
            Math.min(700, startSize.current + startPos.current - ev.clientX)
          );
          onResize(newW);
        } else {
          const newH = Math.max(
            120,
            Math.min(600, startSize.current + startPos.current - ev.clientY)
          );
          onResize(newH);
        }
      }

      function onUp() {
        dragging.current = false;
        resizerEl.classList.remove('active');
        document.body.style.cursor = '';
        document.body.style.userSelect = '';
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
      }

      window.addEventListener('mousemove', onMove);
      window.addEventListener('mouseup', onUp);
    },
    [dir, onResize]
  );

  return <div id="resizer" onMouseDown={onMouseDown} />;
}
