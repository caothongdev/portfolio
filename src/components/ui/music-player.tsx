'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { Play, Pause, Volume2, VolumeX, SkipBack, SkipForward, X, Music2 } from 'lucide-react';

interface Song {
  title: string;
  artist: string;
  url: string;
}

interface MusicPlayerProps {
  playlist?: Song[];
  isVisible?: boolean;
  onClose?: () => void;
}

export function MusicPlayer({ playlist = [], isVisible = true, onClose }: MusicPlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.7);
  const [isMuted, setIsMuted] = useState(false);
  const [currentSongIndex, setCurrentSongIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Default playlist if none provided
  const defaultPlaylist: Song[] = [
    {
      title: 'In The Pool',
      artist: 'Kensuke Ushio',
      url: '/music/sample.mp3',
    },
  ];

  const songs = playlist.length > 0 ? playlist : defaultPlaylist;
  const currentSong = songs[currentSongIndex];

  // Format time helper
  const formatTime = useCallback((time: number) => {
    if (!time || isNaN(time) || !isFinite(time)) return '0:00';
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  }, []);

  // Calculate progress percentage
  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  // Handle audio element events
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const getDuration = () => {
      // Try multiple ways to get duration
      if (audio.duration && isFinite(audio.duration) && audio.duration > 0) {
        return audio.duration;
      }
      // Try seekable ranges
      if (audio.seekable && audio.seekable.length > 0) {
        return audio.seekable.end(audio.seekable.length - 1);
      }
      // Try buffered ranges
      if (audio.buffered && audio.buffered.length > 0) {
        return audio.buffered.end(audio.buffered.length - 1);
      }
      return 0;
    };

    const updateDuration = () => {
      const dur = getDuration();
      if (dur > 0) {
        setDuration(dur);
        setIsLoading(false);
      }
    };

    const handleTimeUpdate = () => {
      if (!isDragging) {
        setCurrentTime(audio.currentTime);
        // Keep trying to get duration while playing
        if (duration === 0) {
          updateDuration();
        }
      }
    };

    const handleLoadedMetadata = () => {
      updateDuration();
      setIsLoading(false);
    };

    const handleDurationChange = () => {
      updateDuration();
    };

    const handleCanPlay = () => {
      updateDuration();
      setIsLoading(false);
    };

    const handleCanPlayThrough = () => {
      updateDuration();
      setIsLoading(false);
    };

    const handleProgress = () => {
      // When buffering, try to get duration
      updateDuration();
    };

    const handleEnded = () => {
      if (songs.length > 1) {
        setCurrentSongIndex((prev) => (prev + 1) % songs.length);
      } else {
        setCurrentTime(0);
        setIsPlaying(false);
      }
    };

    const handleError = () => {
      console.error('Audio loading error');
      setIsPlaying(false);
      setIsLoading(false);
    };

    const handleWaiting = () => {
      setIsLoading(true);
    };

    const handlePlaying = () => {
      setIsLoading(false);
      updateDuration();
    };

    // Attach events
    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('durationchange', handleDurationChange);
    audio.addEventListener('canplay', handleCanPlay);
    audio.addEventListener('canplaythrough', handleCanPlayThrough);
    audio.addEventListener('progress', handleProgress);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('error', handleError);
    audio.addEventListener('waiting', handleWaiting);
    audio.addEventListener('playing', handlePlaying);

    // Set initial volume
    audio.volume = volume;

    // Polling for duration (backup method)
    const durationInterval = setInterval(() => {
      if (duration === 0) {
        updateDuration();
      }
    }, 500);

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('durationchange', handleDurationChange);
      audio.removeEventListener('canplay', handleCanPlay);
      audio.removeEventListener('canplaythrough', handleCanPlayThrough);
      audio.removeEventListener('progress', handleProgress);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('error', handleError);
      audio.removeEventListener('waiting', handleWaiting);
      audio.removeEventListener('playing', handlePlaying);
      clearInterval(durationInterval);
    };
  }, [isDragging, songs.length, volume, duration]);

  // Handle song change
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    setCurrentTime(0);
    setDuration(0);
    setIsLoading(true);
    
    // Load new song
    audio.load();
    
    // Auto play if was playing
    if (isPlaying) {
      const playPromise = audio.play();
      if (playPromise) {
        playPromise.catch(() => setIsPlaying(false));
      }
    }
  }, [currentSongIndex]);

  // Handle play/pause
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      const playPromise = audio.play();
      if (playPromise) {
        playPromise.catch(() => setIsPlaying(false));
      }
    } else {
      audio.pause();
    }
  }, [isPlaying]);

  // Toggle play/pause
  const togglePlay = () => {
    setIsPlaying((prev) => !prev);
  };

  // Handle next song
  const handleNext = () => {
    setCurrentSongIndex((prev) => (prev + 1) % songs.length);
  };

  // Handle previous song
  const handlePrevious = () => {
    const audio = audioRef.current;
    // If more than 3 seconds in, restart current song
    if (audio && audio.currentTime > 3) {
      audio.currentTime = 0;
      setCurrentTime(0);
    } else {
      setCurrentSongIndex((prev) => (prev - 1 + songs.length) % songs.length);
    }
  };

  // Handle progress bar click/drag
  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const audio = audioRef.current;
    const progressBar = progressRef.current;
    if (!audio || !progressBar || !duration) return;

    const rect = progressBar.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const newPercent = Math.max(0, Math.min(1, clickX / rect.width));
    const newTime = newPercent * duration;
    
    audio.currentTime = newTime;
    setCurrentTime(newTime);
  };

  // Handle mouse drag for progress
  const handleProgressMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    setIsDragging(true);
    handleProgressClick(e);

    const handleMouseMove = (moveEvent: MouseEvent) => {
      const audio = audioRef.current;
      const progressBar = progressRef.current;
      if (!audio || !progressBar || !duration) return;

      const rect = progressBar.getBoundingClientRect();
      const clickX = moveEvent.clientX - rect.left;
      const newPercent = Math.max(0, Math.min(1, clickX / rect.width));
      const newTime = newPercent * duration;
      
      setCurrentTime(newTime);
    };

    const handleMouseUp = (upEvent: MouseEvent) => {
      const audio = audioRef.current;
      const progressBar = progressRef.current;
      if (!audio || !progressBar || !duration) {
        setIsDragging(false);
        return;
      }

      const rect = progressBar.getBoundingClientRect();
      const clickX = upEvent.clientX - rect.left;
      const newPercent = Math.max(0, Math.min(1, clickX / rect.width));
      const newTime = newPercent * duration;
      
      audio.currentTime = newTime;
      setCurrentTime(newTime);
      setIsDragging(false);
      
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };

  // Handle volume change
  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const audio = audioRef.current;
    if (!audio) return;

    const newVolume = parseFloat(e.target.value);
    audio.volume = newVolume;
    setVolume(newVolume);
    setIsMuted(newVolume === 0);
  };

  // Toggle mute
  const toggleMute = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isMuted) {
      audio.volume = volume || 0.7;
      setIsMuted(false);
    } else {
      audio.volume = 0;
      setIsMuted(true);
    }
  };

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-20 right-4 bg-background/95 backdrop-blur-md border border-primary/20 rounded-xl shadow-2xl p-4 w-80 max-sm:w-[calc(100%-2rem)] max-sm:right-4 max-sm:bottom-20 z-50 animate-in slide-in-from-bottom-5 duration-300">
      {/* Audio Element */}
      <audio
        ref={audioRef}
        src={currentSong?.url}
        preload="auto"
      />

      {/* Close Button */}
      {onClose && (
        <button
          onClick={onClose}
          className="absolute top-2 right-2 p-1.5 hover:bg-secondary rounded-full transition-colors"
          aria-label="Close music player"
        >
          <X className="w-4 h-4" />
        </button>
      )}

      {/* Song Info */}
      <div className="flex items-center gap-3 mb-4 pr-6">
        <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
          {isLoading ? (
            <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          ) : (
            <Music2 className="w-6 h-6 text-primary" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold text-primary/90 text-sm truncate">
            {currentSong?.title || 'No Song'}
          </h3>
          <p className="text-muted-foreground text-xs truncate">
            {currentSong?.artist || 'Unknown Artist'}
          </p>
        </div>
      </div>

      {/* Progress Bar - Custom clickable/draggable */}
      <div className="mb-2">
        <div
          ref={progressRef}
          className="relative w-full h-2 bg-secondary rounded-full cursor-pointer group"
          onClick={handleProgressClick}
          onMouseDown={handleProgressMouseDown}
        >
          {/* Progress fill */}
          <div
            className="absolute top-0 left-0 h-full bg-primary rounded-full transition-all duration-100"
            style={{ width: `${progressPercent}%` }}
          />
          {/* Draggable thumb */}
          <div
            className="absolute top-1/2 -translate-y-1/2 w-3 h-3 bg-primary rounded-full shadow-md opacity-0 group-hover:opacity-100 transition-opacity"
            style={{ left: `calc(${progressPercent}% - 6px)` }}
          />
        </div>
        <div className="flex justify-between text-muted-foreground text-xs mt-1.5">
          <span className="tabular-nums">{formatTime(currentTime)}</span>
          <span className="tabular-nums">{duration > 0 ? formatTime(duration) : '--:--'}</span>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1">
          <button
            onClick={handlePrevious}
            className="p-2 hover:bg-secondary rounded-full transition-colors"
            aria-label="Previous"
          >
            <SkipBack className="w-4 h-4" />
          </button>

          <button
            onClick={togglePlay}
            className="p-3 bg-primary hover:bg-primary/90 text-primary-foreground rounded-full transition-colors mx-1"
            aria-label={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? (
              <Pause className="w-5 h-5" />
            ) : (
              <Play className="w-5 h-5 ml-0.5" />
            )}
          </button>

          <button
            onClick={handleNext}
            className="p-2 hover:bg-secondary rounded-full transition-colors"
            aria-label="Next"
          >
            <SkipForward className="w-4 h-4" />
          </button>
        </div>

        {/* Volume Control */}
        <div className="flex items-center gap-1">
          <button
            onClick={toggleMute}
            className="p-2 hover:bg-secondary rounded-full transition-colors"
            aria-label={isMuted ? 'Unmute' : 'Mute'}
          >
            {isMuted || volume === 0 ? (
              <VolumeX className="w-4 h-4" />
            ) : (
              <Volume2 className="w-4 h-4" />
            )}
          </button>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={isMuted ? 0 : volume}
            onChange={handleVolumeChange}
            className="w-16 h-1 bg-secondary rounded-lg appearance-none cursor-pointer accent-primary max-sm:hidden"
            aria-label="Volume"
          />
        </div>
      </div>

      {/* Song counter */}
      {songs.length > 1 && (
        <div className="text-center text-muted-foreground text-xs mt-3">
          {currentSongIndex + 1} / {songs.length}
        </div>
      )}
    </div>
  );
}
