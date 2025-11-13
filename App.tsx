// Gemini Image Studio - Main App Component
import React, { useState, useCallback, useEffect } from 'react';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { Homepage } from './components/Homepage';
import { Tabs, Tab } from './components/Tabs';
import { ImageUploader } from './components/ImageUploader';
import { PromptInput } from './components/PromptInput';
import { Button } from './components/Button';
import { ImageGrid } from './components/ImageGrid';
import { Spinner } from './components/Spinner';
import { Toast } from './components/Toast';
import { PricingModal } from './components/PricingModal';
import { LowCreditBanner } from './components/LowCreditBanner';
import { generateIconsFromImage, editImage } from './services/geminiService';
import { saveImageGeneration, decrementUserCredits } from './services/supabaseService';
import { useAuth } from './contexts/AuthContext';
import { ImageFile } from './types';
import { Icon } from './components/Icon';

const App: React.FC = () => {
  const { user, profile, refreshProfile, loading } = useAuth();
  const [activeTab, setActiveTab] = useState<Tab>('generate');
  const [imageFile, setImageFile] = useState<ImageFile | null>(null);
  const [prompt, setPrompt] = useState<string>('');
  const [generatedImages, setGeneratedImages] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingStage, setLoadingStage] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  const [showStudio, setShowStudio] = useState(false);
  const [showPricingModal, setShowPricingModal] = useState(false);

  // Clear studio state when user signs out
  useEffect(() => {
    if (!user) {
      setImageFile(null);
      setGeneratedImages([]);
      setPrompt('');
      setError(null);
      setShowStudio(false);
    }
  }, [user]);

  const handleImageUpload = (file: File) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      setImageFile({
        file: file,
        base64: reader.result as string,
        name: file.name,
      });
      setGeneratedImages([]); // Clear previous results
      setError(null);
    };
    reader.onerror = () => {
      setError('Failed to read the image file.');
    };
    reader.readAsDataURL(file);
  };

  const handleGenerate = useCallback(async () => {
    if (!imageFile) {
      setError('Please upload an image first.');
      return;
    }

    // Check if user is logged in and has credits (if credits system is enabled)
    if (user && profile && profile.credits_remaining <= 0) {
      setError('You have run out of credits. Please purchase more to continue.');
      setShowPricingModal(true);
      return;
    }

    setIsLoading(true);
    setError(null);
    setGeneratedImages([]);
    setLoadingStage('');

    try {
      let results: string[] = [];
      if (activeTab === 'generate') {
        results = await generateIconsFromImage(imageFile.base64, (stage) => {
          if (stage === 'analyzing') {
            setLoadingStage('Analyzing your image...');
          } else if (stage === 'generating') {
            setLoadingStage('Generating 2 icon variations...');
          }
        });
      } else {
        if (!prompt) {
          setError('Please enter an editing prompt.');
          setIsLoading(false);
          return;
        }
        setLoadingStage('Editing your image...');
        const result = await editImage(imageFile.base64, prompt);
        results = [result];
      }
      setGeneratedImages(results);
      setLoadingStage('');

      // Save generation to database if user is logged in
      if (user && profile) {
        try {
          await saveImageGeneration({
            user_id: user.id,
            generation_type: activeTab === 'generate' ? 'icon_generation' : 'image_edit',
            prompt: activeTab === 'edit' ? prompt : null,
            input_image_url: imageFile.base64,
            output_images: results,
          });

          // Decrement credits for all users
          await decrementUserCredits(user.id, 1);
          await refreshProfile(); // Refresh to update credits display
        } catch (dbError) {
          console.error('Error saving to database:', dbError);
          // Don't fail the generation if database save fails
        }
      }

      setToast({
        message: activeTab === 'generate' ? 'Icons generated successfully!' : 'Image edited successfully!',
        type: 'success'
      });
    } catch (e) {
      console.error(e);
      setError(e instanceof Error ? e.message : 'An unknown error occurred.');
      setToast({
        message: 'Failed to process image. Please try again.',
        type: 'error'
      });
    } finally {
      setIsLoading(false);
    }
  }, [imageFile, activeTab, prompt, user, profile, refreshProfile]);

  const handleDownloadSuccess = () => {
    setToast({ message: 'Download started!', type: 'success' });
  };
  
  const isButtonDisabled = isLoading || !imageFile || (activeTab === 'edit' && !prompt);

  // Show homepage if user is not logged in and hasn't started creating
  const shouldShowHomepage = !user && !showStudio && !imageFile && generatedImages.length === 0;

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-900 to-gray-800 text-gray-100 flex items-center justify-center">
        <Spinner title="Loading..." subtitle="Please wait" showDots={false} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-900 to-gray-800 text-gray-100 flex flex-col items-center p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-6xl mx-auto">
        <Header />
        <main className="mt-8">
          {shouldShowHomepage ? (
            <Homepage />
          ) : (
            <>
              <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-2xl p-6 shadow-2xl">
                <Tabs activeTab={activeTab} onTabChange={setActiveTab} />

                {user && profile && (
                  <div className="mt-6" data-banner>
                    <LowCreditBanner
                      creditsRemaining={profile.credits_remaining}
                      onUpgradeClick={() => setShowPricingModal(true)}
                    />
                  </div>
                )}

                <div className="grid md:grid-cols-2 gap-6 mt-6 items-start">
                  <ImageUploader onImageUpload={handleImageUpload} image={imageFile} />

                  <div className="flex flex-col space-y-4">
                    <div className="transition-all duration-300">
                        {activeTab === 'generate' ? (
                            <div className="text-gray-400 p-4 border border-dashed border-gray-600 rounded-lg">
                                <h3 className="font-semibold text-white mb-2">Icon Generation</h3>
                                <p>Upload an image and we'll analyze its core concepts to generate two unique, modern icon assets in different styles.</p>
                            </div>
                        ) : (
                            <PromptInput prompt={prompt} setPrompt={setPrompt} disabled={isLoading} />
                        )}
                    </div>
                    <Button onClick={handleGenerate} disabled={isButtonDisabled}>
                      {isLoading ? 'Generating...' : activeTab === 'generate' ? 'Generate Icons' : 'Apply Edit'}
                      {!isLoading && <Icon name={activeTab === 'generate' ? 'sparkles' : 'edit'} className="w-5 h-5" />}
                    </Button>
                  </div>
                </div>
              </div>

              {error && (
                <div className="mt-6 bg-red-900/50 border border-red-700 text-red-300 p-4 rounded-lg text-center">
                  {error}
                </div>
              )}

              <div className="mt-8">
                {isLoading && (
                  <div className="flex flex-col items-center justify-center space-y-4">
                    <Spinner />
                    {loadingStage && (
                      <p className="text-gray-400 text-sm animate-pulse">{loadingStage}</p>
                    )}
                  </div>
                )}
                {!isLoading && generatedImages.length > 0 && (
                  <ImageGrid
                    images={generatedImages}
                    title={activeTab === 'generate' ? 'Generated Icons' : 'Edited Image'}
                    onDownloadSuccess={handleDownloadSuccess}
                  />
                )}
                {!isLoading && !imageFile && generatedImages.length === 0 && (
                    <div className="text-center py-16 px-6 bg-gray-800/30 border border-dashed border-gray-700 rounded-2xl">
                        <Icon name="image" className="mx-auto h-12 w-12 text-gray-500" />
                        <h3 className="mt-2 text-lg font-medium text-gray-300">Ready to create?</h3>
                        <p className="mt-1 text-gray-500">Upload an image to get started.</p>
                    </div>
                )}
              </div>
            </>
          )}
        </main>
        <Footer />
      </div>

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      {user && showPricingModal && (
        <PricingModal
          isOpen={showPricingModal}
          onClose={() => setShowPricingModal(false)}
          userId={user.id}
        />
      )}
    </div>
  );
};

export default App;
