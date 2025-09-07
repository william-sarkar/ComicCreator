import { GoogleGenAI, Type } from "@google/genai";
import { PersonaCard, Panel } from '../types';

// FIX: Initialize GoogleGenAI with the API key from environment variables.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function generatePersona(prompt: string): Promise<PersonaCard> {
  // FIX: Use correct model for text generation.
  const model = 'gemini-2.5-flash';
  
  const response = await ai.models.generateContent({
    model,
    contents: `Generate a character persona based on the following prompt: "${prompt}". Describe their appearance, style, and outfit. Provide an "embeddingHint" which is a short, descriptive phrase that can be used to maintain character consistency in image generation (e.g., "woman with vibrant pink hair and cybernetic eyes"). Also provide a color palette with 5-7 hex codes.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING, description: "Character's name" },
          appearance: { type: Type.STRING, description: "Detailed description of the character's physical appearance" },
          style: { type: Type.STRING, description: "The character's overall style (e.g., cyberpunk, art deco, anime)" },
          outfit: { type: Type.STRING, description: "Description of the character's typical outfit" },
          embeddingHint: { type: Type.STRING, description: "A short, descriptive phrase for maintaining character consistency in image generation" },
          colorPalette: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "An array of 5-7 hex color codes that define the character's color scheme"
          },
        },
        required: ["name", "appearance", "style", "outfit", "embeddingHint", "colorPalette"]
      },
    },
  });

  // FIX: Use response.text to get the JSON string.
  const jsonString = response.text.trim();
  return JSON.parse(jsonString);
}

export async function generatePanels(storyPrompt: string, persona: PersonaCard, panelCount: number): Promise<Panel[]> {
    // FIX: Use correct model for text generation.
    const model = 'gemini-2.5-flash';
    const response = await ai.models.generateContent({
        model,
        contents: `Create a comic book script with ${panelCount} panels based on this story: "${storyPrompt}". The main character is ${persona.name}. Here is their description: ${persona.appearance}, ${persona.style}, ${persona.outfit}. For each panel, provide a scene description, character actions, and optional dialogue. Number panels sequentially starting from 1.`,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    panels: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                panelNumber: { type: Type.INTEGER },
                                scene: { type: Type.STRING },
                                characters: {
                                    type: Type.ARRAY,
                                    items: {
                                        type: Type.OBJECT,
                                        properties: {
                                            name: { type: Type.STRING },
                                            pose: { type: Type.STRING },
                                            action: { type: Type.STRING },
                                        },
                                        required: ["name", "pose", "action"]
                                    }
                                },
                                dialogue: { type: Type.STRING },
                                productPlacement: { type: Type.STRING }
                            },
                            required: ["panelNumber", "scene", "characters"]
                        }
                    }
                },
                required: ["panels"]
            }
        },
    });

    // FIX: Use response.text to get the JSON string.
    const jsonString = response.text.trim();
    const result = JSON.parse(jsonString);
    return result.panels;
}

export async function generateImagePrompt(panel: Panel, persona: PersonaCard): Promise<string> {
    // FIX: Use correct model for text generation.
    const model = 'gemini-2.5-flash';
    const response = await ai.models.generateContent({
        model,
        contents: `Generate a detailed, visually rich image prompt for a comic book panel.
        Character: ${persona.name} (${persona.embeddingHint}). Appearance: ${persona.appearance}. Outfit: ${persona.outfit}.
        Panel Scene: ${panel.scene}.
        Character Actions: ${panel.characters.map(c => `${c.name} is ${c.action} (${c.pose})`).join(', ')}.
        Style: ${persona.style}.
        Color Palette: Emphasize these colors: ${persona.colorPalette.join(', ')}.
        The prompt should be a single, cohesive paragraph focusing on visual details, suitable for an image generation model.`,
    });

    // FIX: Use response.text to get the text.
    return response.text.trim();
}

export async function generateImage(prompt: string): Promise<string> {
    // FIX: Use correct image generation model name.
    const model = 'imagen-4.0-generate-001';
    const response = await ai.models.generateImages({
        model,
        prompt,
        config: {
            numberOfImages: 1,
            // FIX: Use a supported aspectRatio for comics.
            aspectRatio: "16:9", 
            outputMimeType: 'image/jpeg',
        },
    });

    // FIX: Access generatedImages array correctly to get the base64 image data.
    const base64ImageBytes: string = response.generatedImages[0].image.imageBytes;
    return base64ImageBytes;
}
