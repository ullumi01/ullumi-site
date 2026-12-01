import { get, input, value } from './dom';
const lab = get<HTMLCanvasElement>('lab-art');
const surface = lab.getContext('2d');
function relief() {
  if (!surface) return;
  const angle=.35+value('slice')/100*2.3;
  const {width,height}=lab;
  const pixels=surface.createImageData(width,height);
  for(let y=0;y<height;y++){
    for(let x=0;x<width;x++){
      const u=(x-width*.5)/120;
      const v=(y-height*.52)/110;
      const p=u*4.2+Math.sin(v*2.1)*1.6;
      const normalX=Math.cos(p)*.72;
      const normalY=Math.cos(p)*Math.cos(v*2.1)*.42;
      const illumination=Math.max(.07,.52+normalX*Math.cos(angle)*.6+normalY*Math.sin(angle)*.55);
      const shade=Math.max(.2,1-(u*u+v*v)*.033);
      const i=(y*width+x)*4;
      pixels.data[i]=18+illumination*236*shade;
      pixels.data[i+1]=17+illumination*150*shade;
      pixels.data[i+2]=19+illumination*105*shade;
      pixels.data[i+3]=255;
    }
  }
  surface.putImageData(pixels,0,0);
}
let pendingRelief=0;
input('slice').addEventListener('input',()=>{
  if (pendingRelief) return;
  pendingRelief=requestAnimationFrame(()=>{
    pendingRelief=0;
    relief();
  });
});
const labObserver=new IntersectionObserver(entries=>{
  if (entries.some(entry=>entry.isIntersecting)) {
    relief();
    labObserver.disconnect();
  }
},{rootMargin:'150px'});
labObserver.observe(lab);
