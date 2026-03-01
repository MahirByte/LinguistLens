/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { GoogleGenAI } from "@google/genai";
import { motion, AnimatePresence } from 'motion/react';
import { 
  Upload, 
  Languages, 
  Download, 
  RefreshCw, 
  Image as ImageIcon, 
  Sparkles,
  ArrowRight,
  AlertCircle,
  CheckCircle2
} from 'lucide-react';
import { cn } from './utils';
import { LANGUAGES } from './constants';

export default function App() {
  const [image, setImage] = useState<string | null>(null);
  const [targetLanguage, setTargetLanguage] = useState(LANGUAGES[0].value);
  const [isTranslating, setIsTranslating] = useState(false);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setImage(reader.result as string);
        setResultImage(null);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/jpeg': ['.jpeg', '.jpg'],
      'image/png': ['.png'],
      'image/webp': ['.webp']
    },
    multiple: false
  } as any);

  const handleTranslate = async () => {
    if (!image) return;

    setIsTranslating(true);
    setError(null);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      
      // Extract base64 data
      const base64Data = image.split(',')[1];
      const mimeType = image.split(';')[0].split(':')[1];

      const prompt = `Translate Logo to MultiLingual ${targetLanguage}, the ${targetLanguage} font mimics as same drawing and graphics and decorations`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [
            {
              inlineData: {
                data: base64Data,
                mimeType: mimeType,
              },
            },
            {
              text: prompt,
            },
          ],
        },
      });

      let foundImage = false;
      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
          const resultBase64 = part.inlineData.data;
          setResultImage(`data:image/png;base64,${resultBase64}`);
          foundImage = true;
          break;
        }
      }

      if (!foundImage) {
        throw new Error("No image was generated. Please try again with a different image or language.");
      }

    } catch (err: any) {
      console.error("Translation error:", err);
      setError(err.message || "An unexpected error occurred during translation.");
    } finally {
      setIsTranslating(false);
    }
  };

  const handleDownload = () => {
    if (!resultImage) return;
    const link = document.createElement('a');
    link.href = resultImage;
    link.download = `translated-${targetLanguage.toLowerCase()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const reset = () => {
    setImage(null);
    setResultImage(null);
    setError(null);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 md:p-8">
      {/* Background Glow */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] bg-indigo-500/20 blur-[120px] rounded-full" />
        <div className="absolute -bottom-[10%] -right-[10%] w-[40%] h-[40%] bg-pink-500/20 blur-[120px] rounded-full" />
      </div>

      <main className="w-full max-w-5xl z-10">
        <header className="text-center mb-12">
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-medium text-indigo-300 mb-4"
          >
            <Sparkles className="w-3 h-3" />
            Powered by Gemini AI
          </motion.div>
          <motion.h1 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-5xl md:text-7xl font-display font-bold tracking-tight mb-4"
          >
            Linguist<span className="text-transparent bg-clip-text primary-gradient">Lens</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-zinc-400 text-lg max-w-2xl mx-auto"
          >
            Translate text within images and logos while preserving the original artistic style, graphics, and decorations.
          </motion.p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          {/* Left Column: Input */}
          <section className="space-y-6">
            <div className="glass-panel p-6 space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold flex items-center gap-2">
                  <ImageIcon className="w-5 h-5 text-indigo-400" />
                  Source Image
                </h2>
                {image && (
                  <button 
                    onClick={reset}
                    className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors flex items-center gap-1"
                  >
                    <RefreshCw className="w-3 h-3" />
                    Clear
                  </button>
                )}
              </div>

              {!image ? (
                <div 
                  {...getRootProps()} 
                  className={cn(
                    "relative aspect-video rounded-xl border-2 border-dashed transition-all duration-300 flex flex-col items-center justify-center gap-4 cursor-pointer",
                    isDragActive 
                      ? "border-indigo-500 bg-indigo-500/10" 
                      : "border-white/10 hover:border-white/20 hover:bg-white/5"
                  )}
                >
                  <input {...getInputProps()} />
                  <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center">
                    <Upload className="w-6 h-6 text-zinc-400" />
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-medium">Drop your image here</p>
                    <p className="text-xs text-zinc-500 mt-1">PNG, JPG or WEBP (max 10MB)</p>
                  </div>
                </div>
              ) : (
                <div className="relative aspect-video rounded-xl overflow-hidden border border-white/10 group">
                  <img 
                    src={image} 
                    alt="Source" 
                    className="w-full h-full object-contain bg-black/20"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <button 
                      {...getRootProps()}
                      className="px-4 py-2 rounded-lg bg-white text-black text-sm font-medium flex items-center gap-2"
                    >
                      <input {...getInputProps()} />
                      Change Image
                    </button>
                  </div>
                </div>
              )}

              <div className="space-y-3">
                <label className="text-sm font-medium text-zinc-400 flex items-center gap-2">
                  <Languages className="w-4 h-4" />
                  Target Language
                </label>
                <select 
                  value={targetLanguage}
                  onChange={(e) => setTargetLanguage(e.target.value)}
                  className="w-full bg-zinc-900 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all appearance-none cursor-pointer"
                >
                  {LANGUAGES.map(lang => (
                    <option key={lang.value} value={lang.value}>{lang.label}</option>
                  ))}
                </select>
              </div>

              <button
                onClick={handleTranslate}
                disabled={!image || isTranslating}
                className={cn(
                  "w-full py-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all active:scale-[0.98]",
                  !image || isTranslating 
                    ? "bg-zinc-800 text-zinc-500 cursor-not-allowed" 
                    : "primary-gradient text-white shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/40"
                )}
              >
                {isTranslating ? (
                  <>
                    <RefreshCw className="w-5 h-5 animate-spin" />
                    Translating...
                  </>
                ) : (
                  <>
                    Translate Image
                    <ArrowRight className="w-5 h-5" />
                  </>
                )}
              </button>
            </div>

            {error && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex items-start gap-3"
              >
                <AlertCircle className="w-5 h-5 shrink-0" />
                <p>{error}</p>
              </motion.div>
            )}
          </section>

          {/* Right Column: Output */}
          <section className="space-y-6">
            <div className="glass-panel p-6 space-y-6 min-h-[400px] flex flex-col">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-pink-400" />
                Translated Result
              </h2>

              <div className="flex-1 relative rounded-xl overflow-hidden border border-white/10 bg-black/20 flex items-center justify-center">
                <AnimatePresence mode="wait">
                  {isTranslating ? (
                    <motion.div 
                      key="loading"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="flex flex-col items-center gap-4"
                    >
                      <div className="relative">
                        <div className="w-16 h-16 rounded-full border-4 border-indigo-500/20 border-t-indigo-500 animate-spin" />
                        <Sparkles className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 text-indigo-400" />
                      </div>
                      <p className="text-sm text-zinc-400 animate-pulse">Reimagining your image...</p>
                    </motion.div>
                  ) : resultImage ? (
                    <motion.div 
                      key="result"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="w-full h-full"
                    >
                      <img 
                        src={resultImage} 
                        alt="Result" 
                        className="w-full h-full object-contain"
                        referrerPolicy="no-referrer"
                      />
                    </motion.div>
                  ) : (
                    <motion.div 
                      key="empty"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-center p-8"
                    >
                      <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-4">
                        <ImageIcon className="w-8 h-8 text-zinc-600" />
                      </div>
                      <p className="text-sm text-zinc-500">Your translated image will appear here</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {resultImage && (
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-emerald-400 text-sm font-medium">
                    <CheckCircle2 className="w-4 h-4" />
                    Translation Complete
                  </div>
                  <button
                    onClick={handleDownload}
                    className="w-full py-3 rounded-xl bg-white text-black font-bold flex items-center justify-center gap-2 hover:bg-zinc-200 transition-colors active:scale-[0.98]"
                  >
                    <Download className="w-5 h-5" />
                    Download Image
                  </button>
                </div>
              )}
            </div>

            <div className="glass-panel p-4 text-xs text-zinc-500 leading-relaxed italic">
              "Translate Logo to MultiLingual {targetLanguage}, the {targetLanguage} font mimics as same drawing and graphics and decorations"
            </div>
          </section>
        </div>
      </main>

      <footer className="mt-12 text-zinc-600 text-xs text-center">
        &copy; {new Date().getFullYear()} LinguistLens AI. All rights reserved.
      </footer>
    </div>
  );
}
