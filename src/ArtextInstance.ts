import { artextCall, ArtextCall, ArtextCallable } from "./ArtextCall";
import { styles } from "./ArtextStyle";
import { Artext, ArtextEnvironment, createBlockScope, createEitherScope, createEnvScope, createIfScope, createLetScope, createLink, createSegmentScope, createUnlessScope } from "./ArtextTypes";
import { Callable, freeze } from "./util";
import { AnsiWriter } from "./writers/AnsiWriter";

export type ArtextConfig = {
    ansi?: AnsiWriter;
    console?: ArtextCallable<string> | {
        log: ArtextCallable<string>;
        error: ArtextCallable<string>;
    };
    envbase?: ArtextEnvironment;
};

type ActualArtextConfig = {
    ansi: AnsiWriter;
    log: ArtextCall<string>;
    error: ArtextCall<string>;
    envbase: ArtextEnvironment;
};

export class ArtextInstance extends Callable<ArtextCall<Artext[]> & typeof styles> {
    readonly #config: Readonly<ArtextConfig>;
    readonly #actual: ActualArtextConfig;

    constructor(config: ArtextConfig = {}) {
        super(Object.assign(new ArtextCall((...items) => items), styles));

        let ansi = config.ansi ?? AnsiWriter.default;
        let console = config.console;
        let envbase = config.envbase;

        if (envbase !== undefined) {
            envbase = freeze({ ...envbase });
            ansi = ansi.envbase(envbase);
        }
        else {
            envbase = freeze({});
        }

        let log;
        let error;

        if (console !== undefined && typeof console !== 'function' && !(console instanceof ArtextCall)) {
            console = Object.freeze({ ...console });
            log = artextCall(console.log);
            error = artextCall(console.error);
        }
        else {
            error = log = artextCall(console ?? ansi);
        }

        this.#config = freeze({ ansi, console, envbase });

        this.#actual = freeze({
            ansi,
            log,
            error,
            envbase: envbase
        });

        freeze(this);
    }

    // took away static new - theres no reason for it?
    #new(base: ArtextConfig, config: ArtextConfig | ((config: ActualArtextConfig) => ArtextConfig)) {
        const result = typeof config === 'function' ? config(this.#actual) : config;

        return new ArtextInstance({ ...base, ...result });
    }

    from(config: ArtextConfig | ((config: Readonly<ArtextConfig>) => ArtextConfig)) {
        return this.#new({}, config);
    }

    with(config: ArtextConfig | ((config: Readonly<ArtextConfig>) => ArtextConfig)) {
        return this.#new(this.#config, config);
    }

    get envbase() { return this.#config.envbase; }

    get link() { return createLink; }

    get block() { return createBlockScope; }
    get segment() { return createSegmentScope; }

    get let() { return createLetScope; }
    get env() { return createEnvScope; }

    get if() { return createIfScope; }
    get unless() { return createUnlessScope; }
    get either() { return createEitherScope; }

    get ansi() { return this.#actual.ansi; }

    get log() { return this.#log; } readonly #log = new ArtextCall((...items) => {
        const result = this.#actual.log(...items);
        console.log(result);
        return result;
    });
    get error() { return this.#error; } readonly #error = new ArtextCall((...items) => {
        const result = this.#actual.error(...items);
        console.error(result);
        return result;
    });
}

