import { ArtextInstance } from './ArtextInstance';

export * from './ArtextColors';
export * from './ArtextInstance';
export * from './ArtextProcessing';
export * from './ArtextTypes';
export { AnsiWriter, type AnsiConfig, type AnsiContext, type AnsiState } from './writers/AnsiWriter';

export { ArtextStyle, ArtextStyleSelector } from './ArtextStyle';
export type { ArtextCall } from './ArtextCall';

export const ax = new ArtextInstance();
