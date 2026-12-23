-- Two more ways for an invitation to open. Adding values only: every
-- invitation keeps the opening it has.
ALTER TYPE "OpeningStyle" ADD VALUE IF NOT EXISTS 'glide';
ALTER TYPE "OpeningStyle" ADD VALUE IF NOT EXISTS 'kolam';
