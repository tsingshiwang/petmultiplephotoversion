/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { 
  Upload, 
  Mail, 
  Sparkles, 
  Image as ImageIcon, 
  Heart, 
  Palette, 
  HeartPulse, 
  History, 
  Users, 
  UserCircle, 
  Frame, 
  CreditCard,
  Check,
  Video,
  FileText,
  Film,
  MessageSquare
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface CreationOption {
  id: string;
  label: string;
  icon: React.ElementType;
  subOptions?: string[];
}

const PHOTO_OPTIONS: CreationOption[] = [
  { 
    id: 'memorial', 
    label: 'Memorial Poster Series', 
    icon: Heart,
    subOptions: ['Double Exposure Silhouette', 'Film Reel', 'Polaroid Scrapbook', 'Winding Path Through the Four Seasons']
  },
  { 
    id: 'artistic', 
    label: 'Artistic Memories Series', 
    icon: Palette,
    subOptions: ['Watercolor', 'Classical', 'Oil Painting', 'Charcoal', 'Cartoon']
  },
  { 
    id: 'eternal', 
    label: 'Eternal Memories Series', 
    icon: HeartPulse,
    subOptions: ['Angel Wings', 'Rainbow Bridge', 'Sunshine Fields', 'Good Night', 'Guardian Tree']
  },
  { 
    id: 'digital', 
    label: 'Digital Memory Card', 
    icon: CreditCard,
    subOptions: ['Starry Sky', 'Rainbow Bridge', 'Soft Clouds']
  },
  { 
    id: 'family', 
    label: 'Family & Pet Portrait', 
    icon: Users,
    subOptions: [
      'Scene 1: Classic American Porch at Dusk', 
      'Scene 2: Tranquil Winter Night by the Fireplace', 
      'Scene 3: Picnic in the Autumn Park', 
      'Scene 4: Christmas Morning Miracle'
    ]
  },
  { 
    id: 'personified', 
    label: 'Personified Pet Portrait', 
    icon: UserCircle,
    subOptions: ['Brave Little Knight', 'Vintage Suit Gentleman', 'Elegant Royalty']
  },
  { 
    id: 'frame', 
    label: 'Forever in Frame', 
    icon: Frame 
  },
  { 
    id: 'restoration', 
    label: 'Memory Restoration', 
    icon: History 
  },
];

const VIDEO_OPTIONS: CreationOption[] = [
  {
    id: 'short-memorial',
    label: 'Short Pet Memorial Video',
    icon: Video,
  },
  {
    id: 'personalized-film',
    label: 'Personalized Memory Short Film',
    icon: Film,
  },
  {
    id: 'pet-letters',
    label: 'Letters from My Pet',
    icon: FileText,
  }
];

interface MediaItem {
  url: string;
  type: 'image' | 'video';
}

export default function App() {
  const [creationType, setCreationType] = useState<'photo' | 'video'>('photo');
  const [mediaItems, setMediaItems] = useState<MediaItem[]>([]);
  const [mediaFiles, setMediaFiles] = useState<File[]>([]);
  const [selectedMainOption, setSelectedMainOption] = useState<string | null>(null);
  const [selectedSubOption, setSelectedSubOption] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const [email, setEmail] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleMediaUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files && files.length > 0) {
      const newFiles = Array.from(files);
      setMediaFiles(prev => [...prev, ...newFiles]);

      newFiles.forEach((file: File) => {
        const type = file.type.startsWith('video/') ? 'video' : 'image';
        const reader = new FileReader();
        reader.onloadend = () => {
          setMediaItems(prev => [...prev, { url: reader.result as string, type }]);
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const removeMedia = (index: number) => {
    setMediaItems(prev => prev.filter((_, i) => i !== index));
    setMediaFiles(prev => prev.filter((_, i) => i !== index));
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const handleMainOptionSelect = (label: string) => {
    if (selectedMainOption === label) {
      setSelectedMainOption(null);
      setSelectedSubOption(null);
    } else {
      setSelectedMainOption(label);
      setSelectedSubOption(null);
    }
  };

  const handleCreationTypeChange = (type: 'photo' | 'video') => {
    setCreationType(type);
    setSelectedMainOption(null);
    setSelectedSubOption(null);
  };

  const currentOptions = creationType === 'photo' ? PHOTO_OPTIONS : VIDEO_OPTIONS;
  const currentOption = currentOptions.find(opt => opt.label === selectedMainOption);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleCreate = async () => {
    if (mediaFiles.length === 0) {
      alert('Please upload at least one photo or video!');
      return;
    }
    if (!selectedMainOption) {
      alert('Please select a creation style!');
      return;
    }
    if (currentOption?.subOptions && !selectedSubOption) {
      alert('Please select a sub-style!');
      return;
    }
    if (!email || !email.includes('@')) {
      alert('Please enter a valid email address!');
      return;
    }

    setIsSubmitting(true);

    try {
      // Check total file size (Formspree free tier usually has a 10MB limit)
      const MAX_TOTAL_SIZE = 10 * 1024 * 1024; // 10MB
      const totalSize = mediaFiles.reduce((acc, file) => acc + file.size, 0);
      
      if (totalSize > MAX_TOTAL_SIZE) {
        throw new Error('Total file size is too large. Please ensure all files combined are smaller than 10MB.');
      }

      const finalStyle = selectedSubOption ? `${selectedMainOption} (${selectedSubOption})` : selectedMainOption;
      
      // Formspree submission
      // Using your provided Formspree ID: xykbknpe
      const formspreeId = import.meta.env.VITE_FORMSPREE_ID || 'xykbknpe'; 
      console.log('Using Formspree ID:', formspreeId);
      
      const formData = new FormData();
      formData.append('email', email);
      formData.append('creationType', creationType);
      formData.append('style', finalStyle);
      formData.append('message', message);
      
      // Append all files for Formspree to handle as attachments
      mediaFiles.forEach((file, index) => {
        formData.append(`upload_${index}`, file);
      });

      const response = await fetch(`https://formspree.io/f/${formspreeId}`, {
        method: 'POST',
        body: formData,
        headers: {
          'Accept': 'application/json'
        }
      });

      const data = await response.json();
      console.log('Formspree response:', data);

      if (response.ok) {
        setIsSuccess(true);
      } else {
        // Formspree often returns error details in the JSON body
        const errorMessage = data.errors 
          ? data.errors.map((e: any) => e.message).join(', ') 
          : data.error || 'Failed to submit form';
        throw new Error(errorMessage);
      }
    } catch (error: any) {
      console.error('Submission error:', error);
      alert(error.message || 'Something went wrong. Please try again later.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="min-h-screen bg-[#F7F1F1] flex items-center justify-center p-4">
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-white p-12 rounded-[40px] shadow-xl text-center max-w-md w-full border border-[#EBE3E3]"
        >
          <div className="w-20 h-20 bg-[#FCE4E4] rounded-full flex items-center justify-center mx-auto mb-6">
            <Check className="w-10 h-10 text-[#E8A0A0]" />
          </div>
          <h1 className="text-3xl font-bold mb-4 text-[#4A3F3F]">Magic is Happening!</h1>
          <p className="text-[#8E7F7F] mb-8 leading-relaxed">
            We've received your request. Our artists are working their magic on your pet's memory. Keep an eye on your inbox at <span className="font-semibold text-[#D67B7B]">{email}</span>!
          </p>
          <button 
            onClick={() => {
              setIsSuccess(false);
              setMediaItems([]);
              setMediaFiles([]);
              setSelectedMainOption(null);
              setSelectedSubOption(null);
              setMessage('');
              setEmail('');
            }}
            className="w-full py-4 rounded-2xl bg-[#E8A0A0] text-white font-bold hover:bg-[#D67B7B] transition-colors shadow-lg shadow-[#E8A0A0]/20"
          >
            Create Another
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F1F1] text-[#4A3F3F] font-sans p-4 md:p-8 flex flex-col">
      {/* Header */}
      <header className="max-w-6xl w-full mx-auto text-center mb-8">
        <p className="text-[#8E7F7F] text-lg">
          We'll send the result to your email!
        </p>
      </header>

      <main className="max-w-6xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start flex-grow">
        
        {/* Step 1: Upload Area */}
        <div className="lg:col-span-4">
          <section className="bg-white p-6 rounded-3xl border border-[#EBE3E3] shadow-sm h-full">
            <h2 className="text-lg font-medium mb-6 flex items-center gap-3">
              <span className="flex items-center justify-center w-7 h-7 rounded-full bg-[#E8A0A0] text-white text-sm font-bold">1</span>
              Upload Media
            </h2>
            <div className="space-y-4">
              <div 
                className={`relative border-2 border-dashed border-[#D1C4C4] rounded-2xl flex flex-col items-center justify-center cursor-pointer hover:border-[#E8A0A0] transition-colors overflow-hidden group ${mediaItems.length > 0 ? 'p-2' : 'aspect-square'}`}
                onClick={(e) => {
                  if ((e.target as HTMLElement).closest('.remove-btn')) return;
                  triggerFileInput();
                }}
              >
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleMediaUpload} 
                  accept="image/*,video/*" 
                  multiple
                  className="hidden" 
                />
                
                {mediaItems.length > 0 ? (
                  <div className="grid grid-cols-2 gap-2 w-full">
                    {mediaItems.map((item, index) => (
                      <div key={index} className="relative aspect-square rounded-xl overflow-hidden group/item">
                        {item.type === 'video' ? (
                          <video 
                            src={item.url} 
                            className="w-full h-full object-cover"
                            muted
                          />
                        ) : (
                          <img 
                            src={item.url} 
                            alt={`Upload ${index}`} 
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                        )}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            removeMedia(index);
                          }}
                          className="remove-btn absolute top-1 right-1 w-6 h-6 bg-black/50 hover:bg-red-500 text-white rounded-full flex items-center justify-center transition-colors opacity-0 group-hover/item:opacity-100"
                        >
                          <span className="text-xs font-bold">×</span>
                        </button>
                      </div>
                    ))}
                    <div className="aspect-square border-2 border-dashed border-[#D1C4C4] rounded-xl flex flex-col items-center justify-center hover:border-[#E8A0A0] transition-colors">
                      <Upload className="w-6 h-6 text-[#A69696]" />
                      <span className="text-[10px] mt-1">Add More</span>
                    </div>
                  </div>
                ) : (
                  <div className="text-center p-6">
                    <Upload className="w-10 h-10 mx-auto mb-4 text-[#A69696] group-hover:text-[#E8A0A0] transition-colors" />
                    <p className="text-base font-medium mb-1">Upload Photos/Videos</p>
                    <p className="text-xs text-[#A69696]">Drag & drop or click</p>
                  </div>
                )}
              </div>
              {mediaItems.length > 0 && (
                <p className="text-[10px] text-[#A69696] text-center">
                  {mediaItems.length} items selected. Click to add more.
                </p>
              )}
            </div>
          </section>
        </div>

        {/* Step 2: Creation Options */}
        <div className="lg:col-span-5">
          <section className="bg-white p-6 rounded-3xl border border-[#EBE3E3] shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-medium flex items-center gap-3">
                <span className="flex items-center justify-center w-7 h-7 rounded-full bg-[#E8A0A0] text-white text-sm font-bold">2</span>
                Choose Style
              </h2>
              <div className="flex bg-[#F9F6F6] p-1 rounded-xl border border-[#EBE3E3]">
                <button
                  onClick={() => handleCreationTypeChange('photo')}
                  className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                    creationType === 'photo' 
                      ? 'bg-white text-[#D67B7B] shadow-sm border border-[#EBE3E3]' 
                      : 'text-[#8E7F7F] hover:bg-white/50'
                  }`}
                >
                  Photo
                </button>
                <button
                  onClick={() => handleCreationTypeChange('video')}
                  className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                    creationType === 'video' 
                      ? 'bg-white text-[#D67B7B] shadow-sm border border-[#EBE3E3]' 
                      : 'text-[#8E7F7F] hover:bg-white/50'
                  }`}
                >
                  Video
                </button>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {currentOptions.map((option, index) => {
                const Icon = option.icon;
                const isSelected = selectedMainOption === option.label;
                
                // Logic to render sub-options inline
                const renderSubOptions = () => (
                  <AnimatePresence>
                    {isSelected && option.subOptions && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="col-span-2 overflow-hidden"
                      >
                        <div className="bg-white/50 border border-[#E8A0A0]/30 rounded-2xl p-3 my-2 space-y-1.5">
                          <p className="text-[10px] uppercase tracking-wider text-[#D67B7B] font-bold px-2 mb-1">Select Style</p>
                          {option.subOptions.map((sub) => (
                            <button
                              key={sub}
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedSubOption(sub);
                              }}
                              className={`w-full text-left px-3 py-2 rounded-xl text-sm transition-all flex items-center justify-between ${
                                selectedSubOption === sub
                                  ? 'bg-[#E8A0A0] text-white shadow-sm'
                                  : 'hover:bg-[#FCE4E4] text-[#4A3F3F]'
                              }`}
                            >
                              <span>{sub}</span>
                              {selectedSubOption === sub && <Check className="w-4 h-4" />}
                            </button>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                );

                return (
                  <React.Fragment key={option.id}>
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleMainOptionSelect(option.label)}
                      className={`flex flex-col items-center justify-center p-4 rounded-2xl border transition-all text-center gap-2 h-32 ${
                        isSelected 
                          ? 'bg-[#FCE4E4] border-[#E8A0A0] text-[#D67B7B] shadow-sm' 
                          : 'bg-white border-[#EBE3E3] hover:border-[#D1C4C4]'
                      }`}
                    >
                      <Icon className={`w-6 h-6 ${isSelected ? 'text-[#D67B7B]' : 'text-[#A69696]'}`} />
                      <span className="text-xs font-medium leading-tight">{option.label}</span>
                    </motion.button>
                    
                    {isSelected && option.subOptions && (
                      <div className="col-span-2">
                        {renderSubOptions()}
                      </div>
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </section>
        </div>

        {/* Right: Steps 3 & 4 */}
        <div className="lg:col-span-3 space-y-6">
          {/* Step 3: Words of Love */}
          <section className="bg-white p-6 rounded-3xl border border-[#EBE3E3] shadow-sm">
            <h2 className="text-lg font-medium mb-4 flex items-center gap-3">
              <span className="flex items-center justify-center w-7 h-7 rounded-full bg-[#E8A0A0] text-white text-sm font-bold">3</span>
              Words of Love
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-xs text-[#8E7F7F] mb-1 uppercase tracking-wider font-semibold">
                  Leave a message
                </label>
                <textarea 
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us about your pet..."
                  rows={3}
                  className="w-full px-4 py-3 rounded-xl bg-[#F9F6F6] border border-[#EBE3E3] focus:outline-none focus:ring-2 focus:ring-[#E8A0A0]/50 transition-all resize-none text-sm"
                />
              </div>
            </div>
          </section>

          {/* Step 4: Email & Action */}
          <section className="bg-white p-6 rounded-3xl border border-[#EBE3E3] shadow-sm">
            <h2 className="text-lg font-medium mb-4 flex items-center gap-3">
              <span className="flex items-center justify-center w-7 h-7 rounded-full bg-[#E8A0A0] text-white text-sm font-bold">4</span>
              Where to send?
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-xs text-[#8E7F7F] mb-1 uppercase tracking-wider font-semibold">
                  Enter your email
                </label>
                <input 
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  className="w-full px-4 py-3 rounded-xl bg-[#F9F6F6] border border-[#EBE3E3] focus:outline-none focus:ring-2 focus:ring-[#E8A0A0]/50 transition-all text-sm"
                />
              </div>
            </div>
          </section>

          <div className="space-y-4">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleCreate}
              disabled={isSubmitting}
              className={`w-full py-4 rounded-2xl bg-[#E8A0A0] text-white font-bold text-lg shadow-lg shadow-[#E8A0A0]/20 flex items-center justify-center gap-2 hover:bg-[#D67B7B] transition-colors ${
                isSubmitting ? 'opacity-70 cursor-not-allowed' : ''
              }`}
            >
              {isSubmitting ? (
                <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  Create Magic
                </>
              )}
            </motion.button>

            <div className="text-center">
            </div>
          </div>
        </div>
      </main>

      {/* Footer-like info */}
      <footer className="max-w-6xl w-full mx-auto mt-16 pt-8 border-t border-[#EBE3E3] text-center text-[#A69696] text-sm">
        <p>© 2026 Pet Memory Creator. All rights reserved.</p>
      </footer>
    </div>
  );
}
