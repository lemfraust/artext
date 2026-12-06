import { styles } from "./ArtextStyle";
import { Artext, createBlockScope, createEitherScope, createEnvScope, createIfScope, createLetScope, createLink, createSegmentScope, createUnlessScope } from "./ArtextTypes";
import { freeze } from "./util";
import { ansiWriter, AnsiWriter } from "./writers/AnsiWriter";

const writers: { ansi: AnsiWriter; console: AnsiWriter | undefined; } = {
    ansi: ansiWriter,
    console: undefined
};

const toConsole = (out: 'log' | 'error') => (...items: Artext[]): void => { console[out]((writers.console ?? writers.ansi)(...items)); };

export * from './ArtextColors';
export * from './ArtextProcessing';
export * from './ArtextTypes';

export const ax = freeze({
    ...styles,

    link: createLink,

    block: createBlockScope,
    segment: createSegmentScope,

    let: createLetScope,
    env: createEnvScope,

    if: createIfScope,
    unless: createUnlessScope,
    either: createEitherScope,

    log: toConsole('log'),
    error: toConsole('error'),

    get ansi(): AnsiWriter { return writers.ansi; },
    set ansi(writer: AnsiWriter | undefined) { writers.ansi = writer ?? ansiWriter; },

    get console(): AnsiWriter { return writers.console ?? writers.ansi; },
    set console(writer: AnsiWriter | undefined) { writers.console = writer; },
});


const result = ax.aqua`Hello ${ax.red`world`}!`

ax.log(result)
