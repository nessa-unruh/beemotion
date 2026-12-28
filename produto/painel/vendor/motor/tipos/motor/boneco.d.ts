import { Container, type Texture } from 'pixi.js';
import { type Cena, type Item, type Personagem } from '../nucleo/receita';
import { type Imagem } from './recursos';
export type Boneco = {
    atualizar: (tl: number) => {
        alto: number;
        maos: number[];
    };
};
export declare function boneco(no: Container, tex: Texture, sombra: Texture | null, img: Imagem, i: Pick<Item, 'acao' | 'exagero' | 'ritmo' | 'traco' | 'fala'>, p: Personagem | undefined, c: Cena, sem: number): Boneco;
