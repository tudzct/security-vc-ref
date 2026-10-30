import { capturedFrames } from '../preview/capturedFrames';
import Frame6007_51398 from './frames/Frame6007_51398';
import Frame6007_51418 from './frames/Frame6007_51418';
import Frame6064_79300 from './frames/Frame6064_79300';

export const viewerFrames = {
  "6007:51398": { component: Frame6007_51398, name: "Live Preview", width: 1512.0, height: 982.0 },
  "6007:51418": { component: Frame6007_51418, name: "Details Filled", width: 1512.0, height: 982.0 },
  "6064:79300": { component: Frame6064_79300, name: "Screen Header", width: 390.0, height: 104.0 },
  "6012:45649": capturedFrames["6012:45649"],
  "6012:45653": capturedFrames["6012:45653"],
  "6012:45669": capturedFrames["6012:45669"],
  "6012:45686": capturedFrames["6012:45686"],
  "6066:88997": capturedFrames["6066:88997"],
  "6012:46492": capturedFrames["6012:46492"],
  "6012:46496": capturedFrames["6012:46496"],
  "6012:46515": capturedFrames["6012:46515"],
  "6012:46535": capturedFrames["6012:46535"],
  "6012:46554": capturedFrames["6012:46554"],
  "6012:46566": capturedFrames["6012:46566"],
  "6012:46585": capturedFrames["6012:46585"],
  "6066:88993": capturedFrames["6066:88993"],
  "6012:45757": capturedFrames["6012:45757"],
  "6012:45762": capturedFrames["6012:45762"],
  "6012:45766": capturedFrames["6012:45766"],
  "6012:45770": capturedFrames["6012:45770"],
  "6012:45783": capturedFrames["6012:45783"],
  "6012:45796": capturedFrames["6012:45796"],
  "6012:45809": capturedFrames["6012:45809"],
  "6012:45822": capturedFrames["6012:45822"],
  "6066:88986": capturedFrames["6066:88986"],
  "6012:45855": capturedFrames["6012:45855"],
  "6012:46166": capturedFrames["6012:46166"],
  "6012:46477": capturedFrames["6012:46477"],
  "6066:88977": capturedFrames["6066:88977"],
} as const;
export type ViewerFrameId = keyof typeof viewerFrames;
