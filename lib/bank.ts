import bankAcc from '@/data/bank-acc.json';
import type { Bank, Soal, Stimulus } from './types';

/** Bank soal ACC hasil impor dokumen tryout (scripts/impor.py). */
export const BANK_ACC = bankAcc as unknown as Bank;

export const semuaStimulus = (): Record<string, Stimulus> => BANK_ACC.stimulus;
export const soalBank = (): Soal[] => BANK_ACC.soal;
