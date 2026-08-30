'use client';

import { useState, useRef, useEffect } from 'react';

export default function RecordingCard({ onTranscribeComplete, onDemoTrigger, loading, setLoading }) {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [statusText, setStatusText] = useState('Ready to Record');
  
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const timerIntervalRef = useRef(null);

  const API_BASE_URL = 'http://localhost:8000';

  useEffect(() => {
    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, []);

  const formatTime = (secs) => {
    const mins = String(Math.floor(secs / 60)).padStart(2, '0');
    const remainderSecs = String(secs % 60).padStart(2, '0');
    return `${mins}:${remainderSecs}`;
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      // Select best supported MIME type
      let mimeType = 'audio/webm';
      if (MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) {
        mimeType = 'audio/webm;codecs=opus';
      } else if (MediaRecorder.isTypeSupported('audio/mp4')) {
        mimeType = 'audio/mp4';
      } else if (MediaRecorder.isTypeSupported('audio/ogg')) {
        mimeType = 'audio/ogg';
      }

      mediaRecorderRef.current = new MediaRecorder(stream, { mimeType });
      audioChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorderRef.current.onstop = async () => {
        const actualMime = mediaRecorderRef.current?.mimeType || mimeType;
        const ext = actualMime.includes('mp4') ? 'm4a' : actualMime.includes('ogg') ? 'ogg' : actualMime.includes('wav') ? 'wav' : 'webm';
        const audioBlob = new Blob(audioChunksRef.current, { type: actualMime });
        await handleUploadAudio(audioBlob, `consultation_recording.${ext}`);
      };

      mediaRecorderRef.current.start(250); // Collect slice every 250ms
      setIsRecording(true);
      setRecordingSeconds(0);
      setStatusText('Recording Active');

      timerIntervalRef.current = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    } catch (err) {
      alert('Microphone access denied or unavailable. Triggering demo mode instead!');
      onDemoTrigger();
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      setStatusText('Processing Recording...');
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      mediaRecorderRef.current.stream.getTracks().forEach((track) => track.stop());
    }
  };

  const toggleRecording = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  const handleUploadAudio = async (audioBlob, filename = 'consultation_recording.webm') => {
    setLoading(true);
    const formData = new FormData();
    formData.append('file', audioBlob, filename);

    try {
      const response = await fetch(`${API_BASE_URL}/api/consultation/transcribe`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`Server returned error status ${response.status}`);
      }

      const data = await response.json();
      onTranscribeComplete(data);
      setStatusText('Ready to Record');
    } catch (err) {
      console.warn('Backend connection error fallback:', err);
      onDemoTrigger();
    } finally {
      setLoading(false);
    }
  };

  const handleFileUploadChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setLoading(true);
    const formData = new FormData();
    formData.append('file', file, file.name);

    try {
      const response = await fetch(`${API_BASE_URL}/api/consultation/transcribe`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) throw new Error(`Status ${response.status}`);
      const data = await response.json();
      onTranscribeComplete(data);
    } catch (err) {
      alert(`Backend Upload Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-soft flex flex-col items-center justify-center space-y-3 text-center">
      {/* Recording Status Badge */}
      <div className="flex items-center space-x-2">
        <div
          className={`w-2.5 h-2.5 rounded-full ${
            isRecording
              ? 'bg-red-600 animate-ping'
              : loading
              ? 'bg-blue-600 animate-pulse'
              : 'bg-slate-400'
          }`}
        />
        <span
          className={`font-semibold text-xs uppercase tracking-wider ${
            isRecording ? 'text-red-600' : loading ? 'text-blue-600' : 'text-slate-500'
          }`}
        >
          {loading ? 'Processing Backend AI...' : statusText}
        </span>
      </div>

      {/* Live Digital Timer */}
      <div className="text-4xl font-extrabold text-blue-600 tracking-tight font-mono">
        {formatTime(recordingSeconds)}
      </div>

      {/* Waveform Visualization */}
      <div className="flex items-center justify-center space-x-1.5 h-10 w-full max-w-[200px] mx-auto py-1">
        {[...Array(7)].map((_, i) => (
          <div
            key={i}
            className={`w-1.5 bg-blue-500 rounded-full h-full waveform-bar ${
              !isRecording ? 'waveform-paused' : ''
            }`}
          />
        ))}
      </div>

      {/* Main Record Button */}
      <div className="w-full flex flex-col space-y-2 pt-1">
        <button
          onClick={toggleRecording}
          disabled={loading}
          className={`w-full py-3 rounded-xl font-semibold text-sm transition-all shadow-sm flex items-center justify-center space-x-2 active:scale-98 text-white ${
            isRecording
              ? 'bg-red-600 hover:bg-red-700'
              : loading
              ? 'bg-slate-400 cursor-not-allowed'
              : 'bg-blue-600 hover:bg-blue-700'
          }`}
        >
          <span className="material-symbols-outlined">
            {isRecording ? 'stop' : loading ? 'hourglass_empty' : 'mic'}
          </span>
          <span>
            {isRecording
              ? 'Stop Recording Consultation'
              : loading
              ? 'Processing Audio...'
              : 'Start Consultation Recording'}
          </span>
        </button>

        {/* Quick Actions */}
        <div className="flex space-x-2 w-full pt-1">
          <button
            onClick={onDemoTrigger}
            disabled={loading}
            className="flex-1 bg-blue-50 hover:bg-blue-100 text-blue-700 py-2 px-3 rounded-lg text-xs font-semibold border border-blue-200 flex items-center justify-center space-x-1.5 transition-colors"
          >
            <span className="material-symbols-outlined text-sm">play_circle</span>
            <span>Run Demo</span>
          </button>

          <label className="flex-1 bg-slate-50 hover:bg-slate-100 text-slate-700 py-2 px-3 rounded-lg text-xs font-semibold border border-slate-200 flex items-center justify-center space-x-1.5 transition-colors cursor-pointer">
            <span class="material-symbols-outlined text-sm">upload_file</span>
            <span>Upload Audio</span>
            <input
              type="file"
              accept="audio/*"
              className="hidden"
              onChange={handleFileUploadChange}
              disabled={loading}
            />
          </label>
        </div>
      </div>
    </section>
  );
}
