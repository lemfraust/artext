import { ArtextCall } from "./ArtextCall";
import { ArtextWriter } from "./ArtextProcessing";
import { styles } from "./ArtextStyle";
import { Artext, ArtextEnvironment, createBlockScope, createEitherScope, createEnvScope, createIfScope, createLetScope, createLink, createSegmentScope, createUnlessScope } from "./ArtextTypes";
import { Callable, freeze } from "./util";
import { AnsiWriter } from "./writers/AnsiWriter";

export type ArtextConfig = {
    ansi?: AnsiWriter;
    console?: ArtextWriter<unknown, string>;
    envbase?: ArtextEnvironment;
};

export class ArtextInstance extends Callable<ArtextCall<Artext[]> & typeof styles> {
    readonly #config: Readonly<ArtextConfig>;
    readonly #actual: Readonly<Required<ArtextConfig>>;

    constructor(config: ArtextConfig = {}) {
        super(Object.assign(new ArtextCall((...items) => items), styles));

        let ansi = config.ansi ?? AnsiWriter.default;
        let console = config.console;
        let envbase = config.envbase;

        if (envbase !== undefined) {
            envbase = freeze({ ...envbase });
            ansi = ansi.envbase(envbase);
            console = console?.envbase(envbase);
        }

        this.#config = freeze({ ...config, envbase });

        this.#actual = freeze({
            ansi,
            console: console ?? ansi,
            envbase: envbase ?? freeze({})
        });

        freeze(this);
    }

    // took away static new - theres no reason for it?
    #new(base: ArtextConfig, config: ArtextConfig | ((config: Readonly<Required<ArtextConfig>>) => ArtextConfig)) {
        const result = typeof config === 'function' ? config(this.#actual) : config;

        return new ArtextInstance({ ...base, ...result });
    }

    from(config: ArtextConfig | ((config: Readonly<Required<ArtextConfig>>) => ArtextConfig)) {
        return this.#new({}, config);
    }

    with(config: ArtextConfig | ((config: Readonly<Required<ArtextConfig>>) => ArtextConfig)) {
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
    get console() { return this.#actual.console; }

    get log() { return this.#log; } readonly #log = new ArtextCall((...items) => {
        const result = this.#actual.console(...items);
        console.log(result);
        return result;
    });
    get error() { return this.#error; } readonly #error = new ArtextCall((...items) => {
        const result = this.#actual.console(...items);
        console.error(result);
        return result;
    });
}

