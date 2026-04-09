'use client';

import { useState, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from '@/lib/firebase';
import { createConfession } from '@/lib/confessions';
import { EmotionTag } from '@/types';
import Image from 'next/image';

const EMOTION_TAGS: EmotionTag[] = ['💔 관계', '😈 욕망', '😶 비밀', '😞 후회', '🔥 논란'];
const MAX_CHARS = 200;
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export default function WriteForm() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [text, setText] = useState('');
  const [emotionTag, setEmotionTag] = useState<EmotionTag | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isFlying, setIsFlying] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const remaining = MAX_CHARS - text.length;
  const counterColor =
    remaining <= 10 ? 'var(--reaction-hot)' : remaining <= 50 ? '#ff9800' : 'var(--text-muted)';

  const handleImageSelect = useCallback((file: File) => {
    if (!ALLOWED_TYPES.includes(file.type)) {
      alert('jpg, png, webp 형식만 업로드 가능합니다.');
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      alert('5MB 이하 이미지만 업로드 가능합니다.');
      return;
    }
    setImageFile(file);
    const reader = new FileReader();
    reader.onloadend = () => setImagePreview(reader.result as string);
    reader.readAsDataURL(file);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      const file = e.dataTransfer.files[0];
      if (file) handleImageSelect(file);
    },
    [handleImageSelect]
  );

  const handleSubmit = async () => {
    if (!text.trim() || isSubmitting) return;
    setIsSubmitting(true);

    try {
      let imageUrl: string | undefined;

      if (imageFile) {
        const imageRef = ref(storage, `confessions/${Date.now()}_${imageFile.name}`);
        await uploadBytes(imageRef, imageFile);
        imageUrl = await getDownloadURL(imageRef);
      }

      await createConfession({
        text: text.trim(),
        imageUrl,
        emotionTag: emotionTag || undefined,
      });

      setIsFlying(true);
      setTimeout(() => {
        setShowToast(true);
      }, 500);
      setTimeout(() => {
        router.push('/');
      }, 2000);
    } catch (err) {
      console.error('Failed to create confession:', err);
      alert('고백 작성에 실패했습니다. 다시 시도해주세요.');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto px-4">
      <h1 className="text-xl font-sans-kr font-medium text-text-primary mb-6 text-center">
        🎋 고백을 털어놓으세요
      </h1>

      <AnimatePresence>
        {!isFlying && (
          <motion.div
            exit={{ opacity: 0, y: -40, scale: 0.95 }}
            transition={{ duration: 0.5, ease: 'easeIn' }}
          >
            {/* Text area */}
            <div className="relative mb-4">
              <textarea
                value={text}
                onChange={(e) => {
                  if (e.target.value.length <= MAX_CHARS) setText(e.target.value);
                }}
                placeholder="지금 이 순간, 가장 솔직한 이야기를 적어보세요. 72시간 후 바람에 사라집니다."
                className="w-full h-40 p-4 rounded-xl border border-bamboo font-serif-kr text-text-primary placeholder:text-text-muted resize-none focus:outline-none focus:border-accent-green transition-colors"
                style={{
                  backgroundColor: 'var(--bg-card)',
                  fontWeight: 300,
                  lineHeight: 1.9,
                }}
              />
              <span
                className="absolute bottom-3 right-3 text-xs font-sans-kr"
                style={{ color: counterColor }}
              >
                {text.length}/{MAX_CHARS}
              </span>
            </div>

            {/* Emotion tags */}
            <div className="mb-4">
              <p className="text-xs text-text-muted font-sans-kr mb-2">감정 태그 (선택)</p>
              <div className="flex flex-wrap gap-2">
                {EMOTION_TAGS.map((tag) => (
                  <button
                    key={tag}
                    onClick={() => setEmotionTag(tag === emotionTag ? null : tag)}
                    className={`px-3 py-1.5 rounded-full text-sm font-sans-kr transition-all border ${
                      tag === emotionTag
                        ? 'border-accent-lime text-accent-lime bg-accent-lime/10'
                        : 'border-bamboo text-text-secondary hover:border-accent-green hover:text-text-primary'
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>

            {/* Image upload */}
            <div
              className={`mb-4 border-2 border-dashed rounded-xl p-6 text-center transition-all cursor-pointer ${
                dragOver ? 'border-accent-lime bg-accent-lime/5' : 'border-bamboo'
              }`}
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleImageSelect(file);
                }}
              />
              {imagePreview ? (
                <div className="relative">
                  <Image
                    src={imagePreview}
                    alt="미리보기"
                    width={400}
                    height={200}
                    className="max-h-48 mx-auto rounded-lg object-contain"
                  />
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setImageFile(null);
                      setImagePreview(null);
                    }}
                    className="absolute top-1 right-1 w-6 h-6 rounded-full bg-bg-primary/80 text-text-primary text-xs flex items-center justify-center"
                  >
                    ✕
                  </button>
                </div>
              ) : (
                <div className="text-text-muted font-sans-kr text-sm">
                  <p>이미지를 드래그하거나 클릭하여 업로드</p>
                  <p className="text-xs mt-1">jpg, png, webp · 최대 5MB</p>
                </div>
              )}
            </div>

            {/* Policy notice */}
            <p className="text-xs text-text-muted font-sans-kr mb-4 leading-relaxed">
              실명, 개인정보, 범죄 자랑, 혐오 표현이 포함된 고백은 신고를 통해 삭제될 수 있습니다.
              모든 고백은 72시간 후 자동으로 사라집니다.
            </p>

            {/* Submit button */}
            <motion.button
              whileTap={{ scale: 0.96 }}
              onClick={handleSubmit}
              disabled={!text.trim() || isSubmitting}
              className={`w-full py-4 rounded-xl font-sans-kr text-base transition-all duration-200 ${
                text.trim() && !isSubmitting
                  ? 'bg-accent-green text-text-primary hover:bg-accent-green/80'
                  : 'bg-bg-card text-text-muted cursor-not-allowed'
              }`}
            >
              {isSubmitting ? '날려보내는 중...' : '바람에 날려보내기 🎋'}
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toast */}
      <AnimatePresence>
        {showToast && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="fixed inset-x-0 bottom-24 flex justify-center z-50"
          >
            <div
              className="px-6 py-3 rounded-full font-sans-kr text-sm text-text-primary"
              style={{ backgroundColor: 'var(--accent-green)' }}
            >
              고백이 대나무 숲으로 날아갔습니다 🌿
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
