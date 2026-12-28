import '@fontsource/big-shoulders-display/latin-900.css';
import '@fontsource/newsreader/latin-500-italic.css';
import '@fontsource/league-gothic/latin-400.css';
import '@fontsource/literata/latin-500-italic.css';
import '@fontsource/gloock/latin-400.css';
import '@fontsource/instrument-sans/latin-500.css';
import '@fontsource/young-serif/latin-400.css';
import '@fontsource/sometype-mono/latin-500.css';
import '@fontsource/bagel-fat-one/latin-400.css';
import '@fontsource/familjen-grotesk/latin-600.css';
import '@fontsource/anybody/latin-900.css';
import '@fontsource/rethink-sans/latin-600.css';
import '@fontsource/bricolage-grotesque/latin-800.css';
import '@fontsource/dm-mono/latin-500.css';
import { type Fonte } from '../nucleo/catalogo';
import type { Receita } from '../nucleo/receita';
export declare const css: (f: Fonte, tam: number) => string;
/** Exige que motor.css esteja na página. */
export declare function carregarFontes(par?: string): Promise<void>;
/** Carrega um arquivo de fonte da pasta do vídeo. */
export declare function carregarFonteDe(arquivo: string, bytes: ArrayBuffer): Promise<void>;
/** Fonte de um texto: a escolhida nele, ou a do vídeo. Arquivo que não carregou usa a do vídeo. */
export declare function fonteDe(r: Receita, escolhida: string | null, papel: 'titulo' | 'texto'): Fonte;
export declare const arquivosDeFonte: (r: Receita) => string[];
