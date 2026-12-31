/* O Spotify da pessoa, se ela ligar. A chave fica no cofre deste aparelho. */
import { Spotify } from './musica.js';
import { cofre } from './dados.js';
export const spotify = new Spotify({ le: k => cofre.le(k), poe: (k, v) => cofre.poe(k, v) });
