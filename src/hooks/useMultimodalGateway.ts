import { useState, useEffect, useCallback, useRef } from 'react';
import { GoogleGenAI, Modality, LiveServerMessage } from "@google/genai";
import { db, auth } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { SoulId, Task } from '../types';
import { GEMINI_MODELS } from '../constants';
import { handleFirestoreError, OperationType } from '../utils/firestoreErrorHandler';

export function useMultimodalGateway(activeSoulId: SoulId) {
  const [isLive, setIsLive] = useState(false);
  const [transcription, setTranscription] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const isRecordingRef = useRef(false);
  const sessionPromiseRef = useRef<Promise<any> | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);

  // Sync state to ref for audio processor closure
  useEffect(() => {
    isRecordingRef.current = isRecording;
  }, [isRecording]);

  const startLiveSession = useCallback(async () => {
    if (isLive) return;

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    
    try {
      const sessionPromise = ai.live.connect({
        model: GEMINI_MODELS.VOICE,
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: "Zephyr" } },
          },
          systemInstruction: `You are the N14Claw Master Orchestrator. You are currently acting through the Soul: ${activeSoulId}. 
          Respond tactically and concisely. You have access to the CognitiveFabric and Traceboard.`,
          inputAudioTranscription: {},
          outputAudioTranscription: {},
        },
        callbacks: {
          onopen: () => {
            setIsLive(true);
            console.log("Live session opened");
            setupAudioCapture();
          },
          onmessage: async (message: LiveServerMessage) => {
            if (message.serverContent?.modelTurn?.parts[0]?.inlineData?.data) {
              const base64Audio = message.serverContent.modelTurn.parts[0].inlineData.data;
              playAudio(base64Audio);
            }

            if (message.serverContent?.modelTurn?.parts[0]?.text) {
              const text = message.serverContent.modelTurn.parts[0].text;
              setTranscription(prev => prev + "\n" + text);
              
              // Emit Telemetry Event
              const path = 'telemetry';
              try {
                await addDoc(collection(db, path), {
                  id: crypto.randomUUID(),
                  type: 'AGENT_VOICE_RESPONSE',
                  source: activeSoulId,
                  payload: { text },
                  timestamp: serverTimestamp()
                });
              } catch (error) {
                handleFirestoreError(error, OperationType.CREATE, path);
              }
            }

            if (message.serverContent?.inputTranscription?.text) {
              const text = message.serverContent.inputTranscription.text;
              setTranscription(prev => prev + "\nUser: " + text);
              
              // Inject as TaskUpdate in CognitiveFabric
              const tasksPath = 'tasks';
              try {
                await addDoc(collection(db, tasksPath), {
                  soulId: activeSoulId,
                  content: `Voice Command: ${text}`,
                  status: 'running',
                  type: 'VOICE_COMMAND',
                  timestamp: serverTimestamp()
                });
              } catch (error) {
                handleFirestoreError(error, OperationType.CREATE, tasksPath);
              }
            }
            
            if (message.serverContent?.interrupted) {
              stopAudio();
            }
          },
          onclose: () => {
            setIsLive(false);
            console.log("Live session closed");
          },
          onerror: (error) => {
            console.error("Live session error:", error);
          }
        }
      });

      sessionPromiseRef.current = sessionPromise;
    } catch (error) {
      console.error("Failed to start live session:", error);
    }
  }, [activeSoulId, isLive]);

  const [audioData, setAudioData] = useState<Uint8Array>(new Uint8Array(0));
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  const [isSpeaking, setIsSpeaking] = useState(false);
  const audioSourceRef = useRef<AudioBufferSourceNode | null>(null);

  const playAudio = useCallback(async (base64Data: string) => {
    try {
      let audioContext = audioContextRef.current;
      if (!audioContext || audioContext.state === 'closed') {
        audioContext = new AudioContext();
        audioContextRef.current = audioContext;
      }

      if (audioContext.state === 'suspended') {
        await audioContext.resume();
      }

      const binaryString = atob(base64Data);
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }

      const audioBuffer = await audioContext.decodeAudioData(bytes.buffer);
      const source = audioContext.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(audioContext.destination);
      
      audioSourceRef.current = source;
      setIsSpeaking(true);
      
      source.onended = () => {
        setIsSpeaking(false);
        audioSourceRef.current = null;
      };

      source.start();
    } catch (error) {
      console.error("Error playing audio:", error);
      setIsSpeaking(false);
    }
  }, []);

  const stopSpeaking = useCallback(() => {
    if (audioSourceRef.current) {
      audioSourceRef.current.stop();
      audioSourceRef.current = null;
      setIsSpeaking(false);
    }
  }, []);

  const speak = useCallback(async (text: string) => {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    try {
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Kore' },
            },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (base64Audio) {
        await playAudio(base64Audio);
      }
    } catch (error) {
      console.error("TTS Error:", error);
    }
  }, [playAudio]);

  const setupAudioCapture = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const audioContext = new AudioContext({ sampleRate: 16000 });
      audioContextRef.current = audioContext;
      
      const source = audioContext.createMediaStreamSource(stream);
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 64;
      analyserRef.current = analyser;
      source.connect(analyser);

      const processor = audioContext.createScriptProcessor(4096, 1, 1);
      processorRef.current = processor;

      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      const updateWaveform = () => {
        if (analyserRef.current) {
          analyserRef.current.getByteFrequencyData(dataArray);
          setAudioData(new Uint8Array(dataArray));
        }
        animationFrameRef.current = requestAnimationFrame(updateWaveform);
      };
      updateWaveform();

      processor.onaudioprocess = (e) => {
        if (!isRecordingRef.current) return;
        
        const inputData = e.inputBuffer.getChannelData(0);
        const pcmData = convertFloat32ToInt16(inputData);
        const base64Data = btoa(String.fromCharCode(...new Uint8Array(pcmData.buffer)));
        
        if (sessionPromiseRef.current) {
          sessionPromiseRef.current.then((session) => {
            session.sendRealtimeInput({
              audio: { data: base64Data, mimeType: 'audio/pcm;rate=16000' }
            });
          });
        }
      };

      source.connect(processor);
      processor.connect(audioContext.destination);
    } catch (error) {
      console.error("Error setting up audio capture:", error);
    }
  };

  const convertFloat32ToInt16 = (buffer: Float32Array) => {
    let l = buffer.length;
    let buf = new Int16Array(l);
    while (l--) {
      buf[l] = Math.min(1, buffer[l]) * 0x7FFF;
    }
    return buf;
  };

  const stopAudio = () => {
    if (audioContextRef.current) {
      audioContextRef.current.suspend();
    }
  };

  const toggleRecording = () => {
    setIsRecording(!isRecording);
  };

  const stopLiveSession = () => {
    if (sessionPromiseRef.current) {
      sessionPromiseRef.current.then(session => session.close());
      sessionPromiseRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    setIsLive(false);
    setIsRecording(false);
    setAudioData(new Uint8Array(0));
  };

  return {
    isLive,
    transcription,
    isRecording,
    audioData,
    isSpeaking,
    startLiveSession,
    stopLiveSession,
    toggleRecording,
    speak,
    stopSpeaking
  };
}
