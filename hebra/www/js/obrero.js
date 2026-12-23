import { hacer } from './generador.js';
onmessage = (e) => postMessage(hacer('c', e.data));
