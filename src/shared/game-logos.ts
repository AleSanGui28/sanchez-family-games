import bomb from "../../assets/word-bomb-logo.svg?no-inline";
import who from "../../assets/quien-soy-logo.png";
import impostor from "../../assets/impostor-logo.png";
import mime from "../../assets/mimica-logo.png";
import taboo from "../../assets/tabu-logo.png";
import pokeno from "../../assets/pokeno-logo.png";

import dice from "../../assets/dice-logo.svg?no-inline";
import stopwatch from "../../assets/stopwatch-logo.png";

export const gameLogos = {
  who,
  impostor,
  mime,
  taboo,
  pokeno,
  stopwatch,
  dice,
  bomb,
} as const;
export type GameId = keyof typeof gameLogos;
