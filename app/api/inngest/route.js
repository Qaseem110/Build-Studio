import { serve } from 'inngest/next';
import { inngest, smoke } from '../../lib/inngest';
export const {GET,POST,PUT}=serve({client:inngest,functions:[smoke]});
