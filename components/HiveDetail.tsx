import { useState, useMemo, useRef, useEffect } from 'react';
import { Hive, HiveNote, NoteType } from '../types';
import { Icon } from './Icon';
import { analyzeHiveNote } from '../services/geminiService';
import { Modal } from './Modal';

// --- SUB-COMPONENTE: MODAL DE LA CÁMARA ---
interface CameraModalProps {
  onClose: () => void;
  onCapture: (imageDataUrl: string) => void;
}
const CameraModal = ({ onClose, onCapture }: CameraModalProps) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);

  useEffect(() => {
    let mediaStream: MediaStream;
    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
      .then(s => {
        mediaStream = s;
        setStream(s);
        if (videoRef.current) {
          videoRef.current.srcObject = s;
        }
      })
      .catch(err => {
        console.error("Error al acceder a la cámara:", err);
        alert("No se pudo acceder a la cámara. Asegúrate de haber dado permiso.");
        onClose();
      });

    return () => {
      if (mediaStream) {
        mediaStream.getTracks().forEach(track => track.stop());
      }
    };
  }, [onClose]);

  const handleCapture = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const imageDataUrl = canvas.toDataURL('image/jpeg');
        onCapture(imageDataUrl);
        onClose();
      }
    }
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Capturar Foto" containerClassName="bg-black">
      <div className="relative">
        <video ref={videoRef} autoPlay playsInline className="w-full h-full rounded-md"></video>
        <canvas ref={canvasRef} className="hidden"></canvas>
      </div>
      <div className="flex justify-center mt-4">
        <button onClick={handleCapture} className="p-4 bg-amber-500 rounded-full text-white">
          <Icon name="camera" className="w-8 h-8"/>
        </button>
      </div>
    </Modal>
  );
};


// --- COMPONENTE PRINCIPAL: DETALLE DE COLMENA ---
interface HiveDetailProps {
  hive: Hive;
  notes: HiveNote[];
  onAddNote: (hiveId: string, type: NoteType, content: string) => void;
  onDeleteNote: (noteId: string) => void;
  onBack: () => void;
  onUpdateHive: (hive: Hive) => void;
}

export const HiveDetail = ({ hive, notes, onAddNote, onDeleteNote, onBack, onUpdateHive }: HiveDetailProps) => {
  const [newNoteText, setNewNoteText] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);

  const isQueenOld = useMemo(() => {
    const oneYearAgo = new Date();
    oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
    return new Date(hive.queenInstallDate) < oneYearAgo;
  }, [hive.queenInstallDate]);

  const handleAddTextNote = () => {
    if (newNoteText.trim()) {
      onAddNote(hive.id, NoteType.Text, newNoteText.trim());
      setNewNoteText('');
    }
  };

  const handleTakePhoto = () => setIsCameraOpen(true);

  const handleRecordAudio = async () => {
    if (isRecording) {
      mediaRecorderRef.current?.stop();
      setIsRecording(false);
    } else {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaRecorderRef.current = new MediaRecorder(stream);
        const audioChunks: Blob[] = [];
        mediaRecorderRef.current.ondataavailable = event => {
          audioChunks.push(event.data);
        };
        mediaRecorderRef.current.onstop = () => {
          const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
          const audioUrl = URL.createObjectURL(audioBlob);
          onAddNote(hive.id, NoteType.Audio, audioUrl);
          stream.getTracks().forEach(track => track.stop());
        };
        mediaRecorderRef.current.start();
        setIsRecording(true);
      } catch (err) {
        console.error("Error al acceder al micrófono:", err);
        alert("No se pudo acceder al micrófono. Asegúrate de haber dado permiso.");
      }
    }
  };
  
  const handleAiAnalysis = async () => {
    if (!newNoteText.trim()) {
      alert("Por favor, escribe una observación primero.");
      return;
    }
    setIsAiLoading(true);
    const userNoteContent = newNoteText.trim();
    onAddNote(hive.id, NoteType.Text, userNoteContent);
    setNewNoteText('');
    const aiResponse = await analyzeHiveNote(userNoteContent, hive, notes);
    onAddNote(hive.id, NoteType.AI, aiResponse);
    setIsAiLoading(false);
  };
  
  const handleToggleSpecialFrames = () => {
      onUpdateHive({ ...hive, hasSpecialFrames: !hive.hasSpecialFrames });
  };

  const getNoteIcon = (type: NoteType) => {
    switch (type) {
      case NoteType.Text: return <Icon name="note" className="text-blue-500" />;
      case NoteType.Photo: return <Icon name="camera" className="text-purple-500" />;
      case NoteType.Audio: return <Icon name="mic" className="text-green-500" />;
      case NoteType.AI: return <Icon name="ai-sparkles" className="text-teal-500" />;
      default: return null;
    }
  };

  return (
    <div className="p-4 md:p-6 pb-20">
      <header className="mb-6">
        <button onClick={onBack} className="flex items-center text-amber-600 hover:text-amber-800 font-semibold mb-3">
          <Icon name="back" className="w-5 h-5 mr-2" />
          Volver a la lista
        </button>
        <h1 className="text-3xl font-bold text-gray-800">{hive.number}</h1>
        <p className="text-gray-500">{hive.locationInApiary || 'Sin ubicación específica'}</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="lg:col-span-2 bg-white p-6 rounded-lg shadow-md space-y-4">
            <h2 className="text-xl font-bold text-gray-700 border-b pb-2 mb-4">Detalles</h2>
            <div className="flex items-center text-gray-700">
                <Icon name="calendar" className="w-6 h-6 mr-3 text-amber-500" />
                <span>Reina instalada: <strong>{new Date(hive.queenInstallDate).toLocaleDateString()}</strong></span>
            </div>
            {isQueenOld && (
                <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-md" role="alert">
                    <p className="font-bold">Alerta: Reina Vieja</p>
                    <p>La reina tiene más de un año. Considera reemplazarla.</p>
                </div>
            )}
            <div className="flex items-center">
                 <input type="checkbox" id="specialFrames" checked={hive.hasSpecialFrames} onChange={handleToggleSpecialFrames} className="h-5 w-5 rounded border-gray-300 text-amber-600 focus:ring-amber-500"/>
                <label htmlFor="specialFrames" className="ml-3 text-gray-700">Tiene cuadros especiales para miel en sección.</label>
            </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md flex flex-col justify-around">
           <h2 className="text-xl font-bold text-gray-700 border-b pb-2 mb-4 text-center">Acciones Rápidas</h2>
           <div className="grid grid-cols-2 gap-4">
             <button onClick={handleTakePhoto} className="flex flex-col items-center justify-center p-4 bg-blue-100 hover:bg-blue-200 rounded-lg transition-colors aspect-square">
                <Icon name="camera" className="w-10 h-10 text-blue-600 mb-2" />
                <span className="font-semibold text-blue-800 text-center">Tomar Foto</span>
            </button>
            <button onClick={handleRecordAudio} className={`flex flex-col items-center justify-center p-4 rounded-lg transition-colors aspect-square ${isRecording ? 'bg-red-200' : 'bg-green-100 hover:bg-green-200'}`}>
                <Icon name="mic" className={`w-10 h-10 mb-2 ${isRecording ? 'text-red-600 animate-pulse' : 'text-green-600'}`} />
                <span className={`font-semibold ${isRecording ? 'text-red-800' : 'text-green-800'}`}>{isRecording ? 'Grabando...' : 'Grabar Audio'}</span>
            </button>
           </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-md mb-8">
        <h2 className="text-xl font-bold text-gray-700 mb-4">Nueva Observación</h2>
        <textarea value={newNoteText} onChange={(e) => setNewNoteText(e.target.value)} className="w-full h-24 p-3 border border-gray-300 rounded-md focus:ring-amber-500 focus:border-amber-500" placeholder="Escribe tus observaciones aquí..." />
        <div className="flex flex-col sm:flex-row justify-end mt-4 gap-3">
            <button onClick={handleAddTextNote} className="px-6 py-3 bg-gray-600 hover:bg-gray-700 text-white font-semibold rounded-lg transition-colors">Guardar Nota</button>
            <button onClick={handleAiAnalysis} disabled={isAiLoading || !newNoteText.trim()} className="px-6 py-3 bg-teal-500 hover:bg-teal-600 text-white font-semibold rounded-lg flex items-center justify-center disabled:bg-gray-400">
                <Icon name="ai-sparkles" className="w-5 h-5 mr-2" />
                {isAiLoading ? 'Analizando...' : 'Analizar con IA'}
            </button>
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-xl font-bold text-gray-700 mb-4">Historial de la Colmena</h2>
        <div className="space-y-4">
          {notes.length > 0 ? [...notes].reverse().map(note => (
            <div key={note.id} className={`p-4 rounded-lg relative flex items-start gap-4 ${note.type === NoteType.AI ? 'bg-teal-50 border-l-4 border-teal-400' : 'bg-gray-50'}`}>
              <div className="flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-full bg-white shadow-sm">{getNoteIcon(note.type)}</div>
              <div className="flex-grow">
                {note.type === 'photo' ? <img src={note.content} alt="Nota de foto" className="rounded-md max-w-full" /> : note.type === 'audio' ? <audio controls src={note.content} className="w-full"></audio> : <p className="text-gray-800 whitespace-pre-wrap">{note.content}</p>}
                <p className="text-xs text-gray-400 mt-2">{new Date(note.timestamp).toLocaleString()}</p>
              </div>
              <button onClick={() => onDeleteNote(note.id)} className="absolute top-2 right-2 p-1 text-gray-400 hover:text-red-500 rounded-full"><Icon name="trash" className="w-4 h-4" /></button>
            </div>
          )) : <p className="text-gray-500 text-center py-4">No hay notas para esta colmena todavía.</p>}
        </div>
      </div>
      {isCameraOpen && <CameraModal onClose={() => setIsCameraOpen(false)} onCapture={(imageDataUrl) => onAddNote(hive.id, NoteType.Photo, imageDataUrl)} />}
    </div>
  );
};