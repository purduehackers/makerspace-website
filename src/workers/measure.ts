import { parseSTL } from '../lib/stl';
import { measuredSize } from '../lib/volume';

// Files stay in the browser. Only return the three extents to the page.
self.onmessage = async ({ data }: MessageEvent<File>) => {
  try {
    const { min, max } = await parseSTL(data);
    self.postMessage(measuredSize(min, max));
  } catch {
    self.postMessage(null);
  }
};
