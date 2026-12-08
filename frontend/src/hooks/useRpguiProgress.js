import { useEffect } from 'react';

export default function useRpguiProgress(ref, value, color = null) {
  useEffect(() => {
    const barra = ref.current;
    if (!window.RPGUI || !barra) return;

    if (!barra.dataset.rpguitype) window.RPGUI.create(barra, 'progress');
    window.RPGUI.set_value(barra, value);

    const relleno = barra.querySelector('.rpgui-progress-fill');
    if (!relleno) return;

    relleno.classList.remove('green', 'red', 'blue');
    if (color) relleno.classList.add(color);
  }, [ref, value, color]);
}
