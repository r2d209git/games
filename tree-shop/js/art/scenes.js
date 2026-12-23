// 배경과 손님의 입구. 좌표는 모두 CSS 픽셀, t는 초. 레티나는 ctx.scale(dpr, dpr)을 걸고 부르면 된다.
export { drawTown, bulbAt, treeHeight, scrollFor, floorBand } from './town.js';
export { drawShop } from './shop.js';
export { drawCustomer, CUSTOMERS } from './customers.js';
