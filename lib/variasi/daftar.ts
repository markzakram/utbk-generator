import type { Famili } from './famili';
import { FAMILI_PK } from './pk';
import { FAMILI_PM } from './pm';
import { FAMILI_PPU } from './ppu';
import { FAMILI_PU } from './pu';
import { FAMILI_PU_INDUKTIF } from './pu-induktif';

/** Semua famili variasi lokal. */
export const FAMILI: Famili[] = [...FAMILI_PK, ...FAMILI_PM, ...FAMILI_PU, ...FAMILI_PU_INDUKTIF, ...FAMILI_PPU];
