import { get } from './dom';
const skip = document.querySelector<HTMLAnchorElement>('.skip');
skip?.addEventListener('click', () => {
  requestAnimationFrame(() => get('main').focus({preventScroll:true}));
});
