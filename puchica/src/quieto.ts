import { AccessibilityInfo } from 'react-native';
let quieto = false;
AccessibilityInfo.isReduceMotionEnabled().then((v) => { quieto = v; }, () => {});
AccessibilityInfo.addEventListener('reduceMotionChanged', (v) => { quieto = v; });
/** ¿La persona pidió menos movimiento en su teléfono? */
export const pideCalma = () => quieto;
