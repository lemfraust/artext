import { artextCall, ArtextCall } from "./ArtextCall";
import { styles } from "./ArtextStyle";
import { Artext, ArtextEnvironment, createBlockScope, createEitherScope, createEnvScope, createIfScope, createLetScope, createLink, createSegmentScope, createUnlessScope } from "./ArtextTypes";
import { Callable, freeze } from "./util";
import { AnsiWriter } from "./writers/AnsiWriter";

export type ArtextConfig = {
    ansi?: AnsiWriter;
    console?: AnsiWriter;
    envbase?: ArtextEnvironment;
};

export class ArtextInstance extends Callable<ArtextCall<Artext[]> & typeof styles> {
    readonly #config: Readonly<ArtextConfig>;
    readonly #ansi: AnsiWriter;
    readonly #console: AnsiWriter;

    constructor(config: ArtextConfig = {}) {
        super(Object.assign(artextCall((...items) => items), styles));

        let ansi = config.ansi ?? AnsiWriter.default;
        let console = config.console;
        let envbase = config.envbase;

        if (envbase) {
            envbase = freeze({ ...envbase });
            ansi = ansi.env(envbase);
            console = console?.env(envbase);
        }

        this.#config = freeze({ ...config, envbase });
        this.#ansi = ansi;
        this.#console = console ?? ansi;
        freeze(this);
    }

    static new(config: ArtextConfig = {}): ArtextInstance {
        return new ArtextInstance(config);
    }

    get new() { return ArtextInstance.new; }

    with(config: ArtextConfig) { return ArtextInstance.new({ ...this.#config, ...config }); }

    get envbase() { return this.#config.envbase; }

    get link() { return createLink; }

    get block() { return createBlockScope; }
    get segment() { return createSegmentScope; }

    get let() { return createLetScope; }
    get env() { return createEnvScope; }

    get if() { return createIfScope; }
    get unless() { return createUnlessScope; }
    get either() { return createEitherScope; }

    get ansi() { return this.#ansi; }
    get console() { return this.#console; }

    get log() { return this.#log; } readonly #log = artextCall((...items) => { console.log(this.#console(...items)); });
    get error() { return this.#error; } readonly #error = artextCall((...items) => { console.error(this.#console(...items)); });
}

