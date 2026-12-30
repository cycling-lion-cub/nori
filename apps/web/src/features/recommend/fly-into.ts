// 고른 답이 캐릭터의 주머니로 날아 들어간다. 장식이라 실패해도 흐름에는 영향이 없다.
export function flyInto(from: HTMLElement, to: HTMLElement | null) {
  if (!to || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return;
  }
  const start = from.getBoundingClientRect();
  const end = to.getBoundingClientRect();
  const ghost = from.cloneNode(true) as HTMLElement;
  ghost.setAttribute('aria-hidden', 'true');
  ghost.tabIndex = -1;
  Object.assign(ghost.style, {
    position: 'fixed',
    left: `${start.left}px`,
    top: `${start.top}px`,
    width: `${start.width}px`,
    height: `${start.height}px`,
    margin: '0',
    zIndex: '30',
    transition: 'none',
    pointerEvents: 'none',
  });
  document.body.append(ghost);
  const x = end.left + end.width / 2 - (start.left + start.width / 2);
  const y = end.top + end.height * 0.25 - (start.top + start.height / 2);
  const flight = ghost.animate(
    [
      { transform: 'none', opacity: 1 },
      {
        transform: `translate(${x * 0.5}px, ${y * 0.5 - 90}px) scale(0.6) rotate(-8deg)`,
        opacity: 1,
        offset: 0.55,
      },
      {
        transform: `translate(${x}px, ${y}px) scale(0.06) rotate(20deg)`,
        opacity: 0.5,
      },
    ],
    { duration: 460, easing: 'cubic-bezier(0.4, 0, 0.7, 1)' },
  );
  const remove = () => ghost.remove();
  flight.finished.then(remove, remove);
}
