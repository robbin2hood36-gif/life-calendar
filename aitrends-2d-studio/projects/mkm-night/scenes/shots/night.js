// 16:9 sample in the Night Ink look (see /projects/mkm/scenes/lib/night.js).
import { registerShot } from '/engine/core.js';
import { nightKal, L169 } from '/projects/mkm/scenes/lib/night.js';
registerShot('n_kal', { draw(g, t) { nightKal(g, t, L169); } });
