import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { motion, AnimatePresence, useInView } from "framer-motion";
import { MapPin, ArrowRight, Quote, Calendar, ChevronLeft, ChevronRight } from "lucide-react";

export interface Story {
  _id?: string;
  id: string;
  couple: string;
  location: string;
  date: string;
  heroImage: string;
  galleryPreview: string[];
  quote: string;
  storySnippet: string;
  images: string[];
}

function normalizeToWebp(url?: string): string {
  if (!url) return "";
  return url.replace(/\.(jpg|jpeg|png)$/i, ".webp");
}

const storiesData: Story[] = [
  {
    id: "s1",
    couple: "Aanya & Dev",
    location: "Udaipur Palace, Rajasthan",
    date: "November 2025",
    heroImage: "/showcase/North indian/YCM00083.webp",
    images: [
      "/showcase/North indian/YCM00083.webp",
      "/showcase/North indian/YCM00059.webp",
      "/showcase/North indian/YCM00135.webp",
      "/showcase/North indian/YCM00193.webp",
    ],
    galleryPreview: [
      "/showcase/North indian/YCM00059.webp",
      "/showcase/North indian/YCM00135.webp",
      "/showcase/North indian/YCM09954.webp",
    ],
    quote: "Kopiko didn't just take pictures; they framed our love as art and preserved the exact magic of our day.",
    storySnippet: "A three-day royal North Indian wedding brought together centuries-old traditions, vibrant sangeet performances, and heartfelt family heritage.",
  },
  {
    id: "s2",
    couple: "Priya & Siddharth",
    location: "Heritage Pavilion, Kerala",
    date: "January 2026",
    heroImage: "/showcase/Traditional Wedd/DSC09570.webp",
    images: [
      "/showcase/Traditional Wedd/DSC09570.webp",
      "/showcase/Traditional Wedd/DSC00186.webp",
      "/showcase/Traditional Wedd/DSC09993.webp",
      "/showcase/Traditional Wedd/DSC09586.webp",
    ],
    galleryPreview: [
      "/showcase/Traditional Wedd/DSC00186.webp",
      "/showcase/Traditional Wedd/DSC09993.webp",
      "/showcase/Traditional Wedd/DSC09586.webp",
    ],
    quote: "Looking through our gallery felt like stepping into an irreplaceable fine-art heirloom.",
    storySnippet: "A serene traditional morning ceremony amidst brass lamps, silk drapes, and unscripted emotional moments.",
  },
  {
    id: "s3",
    couple: "Rhea & Rohan",
    location: "Cliffs of Santorini, Greece",
    date: "October 2025",
    heroImage: "/showcase/Pre-Wedding/ASD05381.webp",
    images: [
      "/showcase/Pre-Wedding/ASD05381.webp",
      "/showcase/Pre-Wedding/ASD06852.webp",
      "/showcase/Pre-Wedding/ASD06864.webp",
      "/showcase/Pre-Wedding/ASD06285.webp",
    ],
    galleryPreview: [
      "/showcase/Pre-Wedding/ASD06852.webp",
      "/showcase/Pre-Wedding/ASD06864.webp",
      "/showcase/Pre-Wedding/AJI03908.webp",
    ],
    quote: "Every frame captured the quiet, romantic energy we shared at sunset.",
    storySnippet: "An intimate pre-wedding editorial shoot wandering through white-washed villages and Aegean sea vistas.",
  },
];

interface StoryCardProps {
  story: Story;
  index: number;
  isInView: boolean;
  onSelect: (story: Story) => void;
}

function StoryCard({ story, index, isInView, onSelect }: StoryCardProps) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const isReversed = index % 2 !== 0;
  const imageCount = story.images.length;

  // Staggered, smooth 3.5s slideshow rhythm so cards rotate with harmonious cadence
  useEffect(() => {
    if (!isInView || isHovered || imageCount <= 1) return;

    let initialTimeout: NodeJS.Timeout | null = null;
    let recurringInterval: NodeJS.Timeout | null = null;

    // Stagger start by 1100ms per card so they transition smoothly in sequence
    const staggerDelay = (index * 1100) % 3500;

    initialTimeout = setTimeout(() => {
      setCurrentSlide((prev) => (prev + 1) % imageCount);
      recurringInterval = setInterval(() => {
        setCurrentSlide((prev) => (prev + 1) % imageCount);
      }, 3500);
    }, staggerDelay || 3500);

    return () => {
      if (initialTimeout) clearTimeout(initialTimeout);
      if (recurringInterval) clearInterval(recurringInterval);
    };
  }, [isInView, isHovered, imageCount, index]);

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentSlide((prev) => (prev - 1 + imageCount) % imageCount);
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentSlide((prev) => (prev + 1) % imageCount);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className={`flex flex-col ${
        isReversed ? "lg:flex-row-reverse" : "lg:flex-row"
      } items-center gap-12 lg:gap-16`}
    >
      {/* Large Hero Portrait Image Slider */}
      <div
        className="w-full lg:w-3/5 aspect-[4/3] relative rounded-3xl overflow-hidden shadow-2xl group cursor-pointer border border-white/10"
        onClick={() => onSelect(story)}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        data-cursor="view"
      >
        {/* Buttery-smooth GPU-composited crossfade with Ken Burns subtle drift */}
        <div className="absolute inset-0 w-full h-full overflow-hidden">
          {story.images.map((imgSrc, imgIdx) => {
            const isActive = imgIdx === currentSlide;
            return (
              <div
                key={imgSrc + imgIdx}
                className={`absolute inset-0 w-full h-full transition-all duration-1000 ease-in-out ${
                  isActive
                    ? "opacity-100 scale-100 z-10"
                    : "opacity-0 scale-105 z-0 pointer-events-none"
                }`}
                style={{ willChange: "opacity, transform", transform: "translateZ(0)" }}
              >
                <Image
                  src={imgSrc}
                  alt={`${story.couple} photo ${imgIdx + 1}`}
                  fill
                  sizes="(max-width: 1024px) 100vw, 60vw"
                  priority={index === 0 && imgIdx < 2}
                  quality={82}
                  className="object-cover filter brightness-[0.9]"
                />
              </div>
            );
          })}
        </div>

        <div className="absolute inset-0 bg-gradient-to-t from-[#2d2a24]/80 via-transparent to-transparent pointer-events-none z-10" />

        {/* Left & Right Slide Controls */}
        <button
          onClick={handlePrev}
          className="absolute left-4 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-[#2d2a24]/75 hover:bg-[#2d2a24] text-white transition-all opacity-0 group-hover:opacity-100 border border-white/10 z-20"
          aria-label="Previous Slide"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <button
          onClick={handleNext}
          className="absolute right-4 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-[#2d2a24]/75 hover:bg-[#2d2a24] text-white transition-all opacity-0 group-hover:opacity-100 border border-white/10 z-20"
          aria-label="Next Slide"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        {/* Slide Indicators / Dots */}
        <div className="absolute bottom-6 right-6 flex gap-1.5 z-20 bg-black/35 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-white/10">
          {story.images.map((_, i) => (
            <button
              key={i}
              onClick={(e) => {
                e.stopPropagation();
                setCurrentSlide(i);
              }}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                currentSlide === i ? "bg-white w-3" : "bg-white/40 w-1.5"
              }`}
              aria-label={`Go to slide ${i + 1}`}
            />
          ))}
        </div>

        {/* Floating Couple Name Plate */}
        <div className="absolute bottom-4 left-4 sm:bottom-6 sm:left-6 z-20 pointer-events-none">
          <h3 className="font-serif-primary text-lg sm:text-3xl font-light tracking-wide text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.5)]">
            {story.couple}
          </h3>
        </div>

        {/* Location Pin Badge */}
        <div className="absolute top-6 left-6 text-[10px] uppercase tracking-[0.2em] text-white flex items-center gap-2 font-sans-clean z-20 pointer-events-none drop-shadow-[0_2px_8px_rgba(0,0,0,0.5)]">
          <MapPin className="w-3.5 h-3.5" />
          <span>{story.location}</span>
        </div>
      </div>

      {/* Narrative Details */}
      <div className="w-full lg:w-2/5 flex flex-col items-start text-left">
        {/* Chapter Index & Date */}
        <div className="flex items-center gap-4 mb-6">
          <span className="font-serif-primary text-5xl md:text-6xl text-white/20 font-extralight select-none leading-none">
            0{index + 1}
          </span>
          <div className="h-[1px] w-8 bg-white/20" />
          <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.3em] text-zinc-300 font-sans-clean">
            <Calendar className="w-3.5 h-3.5" /> {story.date}
          </div>
        </div>

        {/* Quote Block */}
        <div className="relative border-l border-white/30 pl-6 my-4">
          <Quote className="w-4 h-4 text-white/40 absolute -top-2 left-3 -z-10" />
          <p className="font-sans-clean text-xs uppercase tracking-[0.25em] font-semibold text-zinc-200 leading-relaxed">
            "{story.quote}"
          </p>
        </div>

        <p className="font-sans-clean text-xs md:text-sm text-zinc-300 leading-relaxed font-light my-6">
          {story.storySnippet}
        </p>

        <button
          onClick={() => onSelect(story)}
          data-cursor="view"
          className="group inline-flex items-center gap-3 text-xs uppercase tracking-[0.25em] font-semibold text-white hover:text-white transition-colors"
        >
          <span>Read Full Story & Gallery</span>
          <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
        </button>
      </div>
    </motion.div>
  );
}

export default function FeaturedStories() {
  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { amount: 0.15 });

  const [selectedStory, setSelectedStory] = useState<Story | null>(null);
  const [stories, setStories] = useState<Story[]>(storiesData);

  useEffect(() => {
    async function loadData() {
      try {
        const res = await fetch("/api/galleries");
        if (res.ok) {
          const data = await res.json();
          if (data && data.length > 0) {
            const mapped = data
              .filter((s: any) => !s.hidden)
              .map((s: any) => ({
                ...s,
                id: s._id || s.id,
                heroImage: normalizeToWebp(s.heroImage),
                images: (s.images || []).map(normalizeToWebp),
                galleryPreview: (s.galleryPreview || []).map(normalizeToWebp),
              }));
            setStories(mapped);
          }
        }
      } catch (error) {
        console.error("Failed to load stories:", error);
      }
    }
    loadData();
  }, []);

  return (
    <section ref={sectionRef} id="stories" className="py-28 md:py-36 bg-[#565146] text-white relative">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-20">
          <div>
            <span className="text-xs uppercase tracking-[0.35em] text-white font-sans-clean">
              Editorial Narratives
            </span>
            <h2 className="font-serif-primary text-4xl sm:text-6xl md:text-7xl font-light tracking-tight text-white mt-2">
              Featured Love Stories
            </h2>
          </div>
          <p className="font-sans-clean text-xs md:text-sm text-zinc-300 max-w-md mt-4 md:mt-0 leading-relaxed font-light">
            Behind every couple lies a unique journey. Here is how we frame their unscripted chapters into fine art.
          </p>
        </div>

        {/* Story Cards List */}
        <div className="flex flex-col gap-24">
          {stories.map((story, index) => (
            <StoryCard
              key={story._id ?? story.id ?? index}
              story={story}
              index={index}
              isInView={isInView}
              onSelect={setSelectedStory}
            />
          ))}
        </div>
      </div>

      {/* Story Details Drawer / Modal */}
      <AnimatePresence>
        {selectedStory && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[9995] bg-[#2d2a24]/95 backdrop-blur-2xl flex justify-end"
            onClick={() => setSelectedStory(null)}
          >
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="w-full max-w-3xl h-full bg-[#464239] text-white overflow-y-auto p-8 md:p-14 border-l border-white/15 flex flex-col justify-between"
              onClick={(e) => e.stopPropagation()}
            >
              <div>
                <button
                  onClick={() => setSelectedStory(null)}
                  className="mb-8 px-4 py-2 rounded-full bg-white/10 text-xs uppercase tracking-[0.2em] text-zinc-200 hover:text-white"
                >
                  ← Back to Stories
                </button>

                <span className="text-xs uppercase tracking-[0.3em] text-white font-sans-clean block mb-2">
                  {selectedStory.location}
                </span>
                <h2 className="font-serif-primary text-5xl font-light text-white mb-6">
                  {selectedStory.couple}
                </h2>

                <p className="font-sans-clean text-sm text-zinc-200 leading-relaxed font-light mb-8">
                  {selectedStory.storySnippet} Every ritual, speech, and twilight toast framed as timeless fine art.
                </p>

                {/* Gallery Previews */}
                <h4 className="font-serif-primary text-2xl text-white mb-4">
                  Story Snapshot Highlights
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
                  {selectedStory.galleryPreview.map((img, i) => (
                    <div key={i} className="relative aspect-[3/4] rounded-xl overflow-hidden bg-[#2d2a24]">
                      <Image
                        src={img}
                        alt="Preview"
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        quality={80}
                        className="object-cover"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t border-white/15 pt-6 flex justify-between items-center">
                <span className="text-xs uppercase tracking-[0.2em] text-zinc-300">KOPIKO Editorial</span>
                <button
                  onClick={() => setSelectedStory(null)}
                  className="px-6 py-2.5 rounded-full bg-amber-300 text-zinc-950 text-xs uppercase tracking-[0.2em] font-semibold"
                >
                  Close Story
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
