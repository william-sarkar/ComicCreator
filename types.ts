export interface PersonaCard {
  name: string;
  appearance: string;
  style: string;
  outfit: string;
  embeddingHint: string;
  colorPalette: string[];
}

export interface CharacterAction {
  name: string;
  pose: string;
  action: string;
}

export interface Panel {
  panelNumber: number;
  scene: string;
  characters: CharacterAction[];
  dialogue?: string;
  productPlacement?: string;
}

export interface PanelResult {
  panel: Panel;
  imagePrompt: string;
  generatedImageUrl: string;
  finalImageUrl: string;
}