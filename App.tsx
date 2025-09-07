import React, { useState, useCallback } from 'react';
import { PersonaCard, Panel, PanelResult } from './types';
import * as geminiService from './services/geminiService';
import { Node } from './components/Node';
import { SparklesIcon } from './components/icons/SparklesIcon';
import { DocumentTextIcon } from './components/icons/DocumentTextIcon';
import { PhotoIcon } from './components/icons/PhotoIcon';
import { ViewColumnsIcon } from './components/icons/ViewColumnsIcon';
import { PlayIcon } from './components/icons/PlayIcon';
import { ArrowDownIcon } from './components/icons/ArrowDownIcon';
import { ArrowPathIcon } from './components/icons/ArrowPathIcon';
import { CodeBracketIcon } from './components/icons/CodeBracketIcon';
import { ClipboardIcon } from './components/icons/ClipboardIcon';
import { ChatBubbleLeftRightIcon } from './components/icons/ChatBubbleLeftRightIcon';

// FIX: Provide the implementation for the App component. This resolves the module error.
const App: React.FC = () => {
  const [personaPrompt, setPersonaPrompt] = useState<string>('A punk rock hacker from the futuristic streets of Neo-Kyoto');
  const [storyPrompt, setStoryPrompt] = useState<string>('Our hero discovers a hidden data chip that could bring down the mega-corporation controlling the city.');
  const [panelCount, setPanelCount] = useState<number>(3);
  
  const [persona, setPersona] = useState<PersonaCard | null>(null);
  const [panels, setPanels] = useState<Panel[]>([]);
  const [panelResults, setPanelResults] = useState<PanelResult[]>([]);

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [currentTask, setCurrentTask] = useState<string>('');

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const handleGenerateComic = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    setPersona(null);
    setPanels([]);
    setPanelResults([]);

    try {
      // Step 1: Generate Persona
      setCurrentTask('Generating character persona...');
      const newPersona = await geminiService.generatePersona(personaPrompt);
      setPersona(newPersona);

      // Step 2: Generate Panels
      setCurrentTask('Generating story panels...');
      const newPanels = await geminiService.generatePanels(storyPrompt, newPersona, panelCount);
      setPanels(newPanels);

      // Step 3: Generate Image Prompts and Images for each panel
      const results: PanelResult[] = [];
      for (const panel of newPanels) {
        setCurrentTask(`Generating image prompt for panel ${panel.panelNumber}...`);
        const imagePrompt = await geminiService.generateImagePrompt(panel, newPersona);
        
        setCurrentTask(`Generating image for panel ${panel.panelNumber}...`);
        const imageBase64 = await geminiService.generateImage(imagePrompt);
        
        results.push({
          panel,
          imagePrompt,
          generatedImageUrl: `data:image/jpeg;base64,${imageBase64}`,
          finalImageUrl: `data:image/jpeg;base64,${imageBase64}`, // Initially the same
        });
        setPanelResults([...results]);
      }

    } catch (e) {
      console.error(e);
      setError(e instanceof Error ? e.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
      setCurrentTask('');
    }
  }, [personaPrompt, storyPrompt, panelCount]);

  return (
    <div className="bg-gray-900 min-h-screen text-gray-200 font-sans p-4 sm:p-8">
      <div className="max-w-7xl mx-auto">
        <header className="text-center mb-12">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600">
            Gemini Comic Creator
          </h1>
          <p className="text-lg text-gray-400 mt-2">
            Bring your stories to life. Instantly generate characters, scripts, and artwork for your own comic book.
          </p>
        </header>

        <main className="space-y-8">
          {/* Input Section */}
          <Node title="Story Input" icon={<DocumentTextIcon className="w-6 h-6" />}>
            <div className="space-y-6">
              <div>
                <label htmlFor="persona-prompt" className="block text-sm font-medium text-gray-300 mb-2">Character Idea</label>
                <input
                  type="text"
                  id="persona-prompt"
                  value={personaPrompt}
                  onChange={(e) => setPersonaPrompt(e.target.value)}
                  className="w-full bg-gray-900 border border-gray-600 rounded-lg px-4 py-2 focus:ring-2 focus:ring-purple-500 focus:outline-none transition"
                  placeholder="e.g., A grizzled space detective"
                />
              </div>
              <div>
                <label htmlFor="story-prompt" className="block text-sm font-medium text-gray-300 mb-2">Story Idea</label>
                <textarea
                  id="story-prompt"
                  rows={3}
                  value={storyPrompt}
                  onChange={(e) => setStoryPrompt(e.target.value)}
                  className="w-full bg-gray-900 border border-gray-600 rounded-lg px-4 py-2 focus:ring-2 focus:ring-purple-500 focus:outline-none transition"
                  placeholder="e.g., The detective investigates a mysterious signal from a derelict spaceship."
                />
              </div>
               <div>
                <label htmlFor="panel-count" className="block text-sm font-medium text-gray-300 mb-2">Number of Panels</label>
                <input
                  type="number"
                  id="panel-count"
                  value={panelCount}
                  onChange={(e) => setPanelCount(Number(e.target.value))}
                  min="1"
                  max="8"
                  className="w-32 bg-gray-900 border border-gray-600 rounded-lg px-4 py-2 focus:ring-2 focus:ring-purple-500 focus:outline-none transition"
                />
              </div>
            </div>
            <div className="mt-6 text-center">
              <button
                onClick={handleGenerateComic}
                disabled={isLoading}
                className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-bold py-3 px-8 rounded-full shadow-lg transform hover:scale-105 transition-transform duration-300 ease-in-out disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center mx-auto"
              >
                {isLoading ? (
                  <>
                    <ArrowPathIcon className="animate-spin w-5 h-5 mr-2" />
                    <span>{currentTask || 'Generating...'}</span>
                  </>
                ) : (
                  <>
                    <PlayIcon className="w-5 h-5 mr-2" />
                    <span>Generate Comic</span>
                  </>
                )}
              </button>
            </div>
            {error && <p className="text-red-400 mt-4 text-center">{error}</p>}
          </Node>
          
          {isLoading && !persona && (
            <div className="text-center py-8">
              <ArrowPathIcon className="animate-spin w-8 h-8 mx-auto text-purple-400" />
              <p className="mt-2 text-lg">{currentTask}</p>
            </div>
          )}

          {persona && (
            <>
              <ArrowDownIcon className="w-8 h-8 mx-auto text-gray-600" />
              <Node title="Generated Persona" icon={<SparklesIcon className="w-6 h-6" />}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="text-xl font-bold text-pink-400">{persona.name}</h3>
                    <p className="text-gray-400 mt-1 italic">"{persona.embeddingHint}"</p>
                    <div className="mt-4 space-y-2">
                      <p><strong>Appearance:</strong> {persona.appearance}</p>
                      <p><strong>Style:</strong> {persona.style}</p>
                      <p><strong>Outfit:</strong> {persona.outfit}</p>
                    </div>
                  </div>
                  <div>
                    <h4 className="font-bold mb-2">Color Palette</h4>
                    <div className="flex flex-wrap gap-2">
                      {persona.colorPalette.map((color, index) => (
                        <div key={index} className="flex items-center space-x-2 bg-gray-700 rounded-lg p-2">
                          <div className="w-6 h-6 rounded-md border-2 border-gray-500" style={{ backgroundColor: color }} />
                          <span className="font-mono text-sm">{color}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </Node>
            </>
          )}

          {panelResults.length > 0 && (
            <>
             <ArrowDownIcon className="w-8 h-8 mx-auto text-gray-600" />
             <Node title="Generated Comic Panels" icon={<ViewColumnsIcon className="w-6 h-6" />}>
                <div className="space-y-12">
                  {panelResults.map(({ panel, imagePrompt, finalImageUrl }) => (
                    <div key={panel.panelNumber} className="bg-gray-900/50 p-4 rounded-lg border border-gray-700">
                      <h3 className="font-bold text-xl mb-4 text-purple-300">Panel {panel.panelNumber}</h3>
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
                        {/* Image */}
                        <div className="relative aspect-video rounded-lg overflow-hidden border-2 border-gray-600 bg-gray-800">
                          {finalImageUrl ? (
                            <img src={finalImageUrl} alt={`Panel ${panel.panelNumber}`} className="w-full h-full object-cover" />
                          ) : (
                             <div className="w-full h-full flex items-center justify-center">
                               <PhotoIcon className="w-16 h-16 text-gray-600" />
                             </div>
                          )}
                           {panel.dialogue && (
                            <div className="absolute bottom-2 left-2 right-2 bg-white text-black p-2 rounded-md shadow-lg text-sm sm:text-base">
                              <p>{panel.dialogue}</p>
                            </div>
                           )}
                        </div>

                        {/* Details */}
                        <div className="space-y-4">
                           <div>
                            <h4 className="font-semibold text-lg flex items-center"><ChatBubbleLeftRightIcon className="w-5 h-5 mr-2" /> Scene & Dialogue</h4>
                            <p className="text-gray-400 mt-1">{panel.scene}</p>
                            {panel.characters.map((char, i) => (
                               <p key={i} className="text-gray-400 mt-1 italic">
                                 <strong>{char.name}:</strong> {char.action} ({char.pose})
                               </p>
                            ))}
                          </div>
                          
                          <div>
                            <h4 className="font-semibold text-lg flex items-center"><CodeBracketIcon className="w-5 h-5 mr-2" /> Image Prompt</h4>
                            <div className="relative">
                              <p className="text-gray-400 mt-1 bg-gray-800 p-3 rounded-md text-sm font-mono whitespace-pre-wrap">{imagePrompt}</p>
                              <button onClick={() => copyToClipboard(imagePrompt)} className="absolute top-2 right-2 p-1.5 text-gray-400 bg-gray-700 rounded-md hover:bg-gray-600 hover:text-white transition" aria-label="Copy prompt">
                                <ClipboardIcon className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
             </Node>
            </>
          )}

        </main>

        <footer className="text-center mt-12 text-gray-500">
          <p>Powered by Google Gemini API</p>
        </footer>
      </div>
    </div>
  );
};

export default App;
