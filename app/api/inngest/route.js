import { serve } from 'inngest/next';
import { inngest, smoke, buildJob } from '../../lib/inngest';
export const maxDuration=60;
export const {GET,POST,PUT}=serve({client:inngest,functions:[smoke,buildJob]});
