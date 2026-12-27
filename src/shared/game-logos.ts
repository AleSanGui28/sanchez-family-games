import who from "../../assets/quien-soy-logo.png";
import impostor from "../../assets/impostor-logo.png";
import mime from "../../assets/mimica-logo.png";
import taboo from "../../assets/tabu-logo.png";

export const gameLogos = { who, impostor, mime, taboo } as const;
export type GameId = keyof typeof gameLogos;
