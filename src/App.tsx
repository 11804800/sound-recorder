import { FaMicrophone } from "react-icons/fa"
import AudioPlayer from "./Component/AudioPlayer"
import { useEffect, useRef, useState } from "react"
import { BiStopCircle } from "react-icons/bi";
import { TiTimes } from "react-icons/ti";



// Utility function to format time
const formatTime = (seconds: number) => {
  const m = Math.floor(seconds / 60).toString().padStart(2, '0');
  const s = (seconds % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
};

function App() {

  const [elapsedTime, setElapsedTime] = useState<number>(0);
  const [mediaRec, setMediaRec] = useState<any>(null);
  const [mediaStream, setMediaStream] = useState<any>(null);
  const [blob, setBlob] = useState<any>(null);
  const [audio, setAudio] = useState<any>(null);
  const [startRec, setStartRec] = useState(false);
  const intervalRef = useRef<any>(null);

  const canvasref = useRef<any>(null);
  const animationRef = useRef<any>(null);
  const analyserRef = useRef<any>(null);


  const volumeHistoryRef = useRef<number[]>([]);

  const MAX_BARS = 63;
  const BAR_GAP = 4;

  let chunks: any = [];
  let recording: boolean = true;



  useEffect(() => {
    if (mediaStream) {

      const audioContext: any = new window.AudioContext();
      const source = audioContext.createMediaStreamSource(mediaStream);
      const analyser = audioContext.createAnalyser();

      analyser.fftSize = 128;
      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);

      analyserRef.current = analyser;
      source.connect(analyser);

      const canvas = canvasref.current;
      const ctx = canvas?.getContext('2d');
      if (!ctx || !canvas) return; // Add null check for canvas context
      const canvasWidth = canvas.width;
      const canvasHeight = canvas.height;
      const barWidth = (canvasWidth - (MAX_BARS - 1) * BAR_GAP) / MAX_BARS;

      const BAR_RADIUS = 3;

      const drawRoundedRect = (x: number, y: number, width: number, height: number, radius: number) => {
        if (width < 2 * radius) radius = width / 2;
        if (height < 2 * radius) radius = height / 2;
        ctx.beginPath();
        ctx.moveTo(x + radius, y);
        ctx.arcTo(x + width, y, x + width, y + height, radius);
        ctx.arcTo(x + width, y + height, x, y + height, radius);
        ctx.arcTo(x, y + height, x, y, radius);
        ctx.arcTo(x, y, x + width, y, radius);
        ctx.closePath();
        ctx.fill();
      };
      const THROTTLE_INTERVAL = 20;
      let lastUpdateTime = 0;
      let newBarAdded = false;

      const draw = (timestamp: number) => {
        if (!mediaStream.active) {
          cancelAnimationFrame(animationRef.current);
          return;
        }

        animationRef.current = requestAnimationFrame(draw);
        const deltaTime = timestamp - lastUpdateTime;
        newBarAdded = false;

        if (deltaTime >= THROTTLE_INTERVAL) {
          lastUpdateTime = timestamp;
          analyserRef.current.getByteFrequencyData(dataArray);
          let sumOfSquares = 0;
          for (let i = 0; i < bufferLength; i++) {
            sumOfSquares += dataArray[i] * dataArray[i];
          }
          const rms = Math.sqrt(sumOfSquares / bufferLength);
          const normalizedVolume = rms / 250;
          volumeHistoryRef.current.push(normalizedVolume);
          if (volumeHistoryRef.current.length > MAX_BARS) {
            volumeHistoryRef.current.shift();
          }
          newBarAdded = true;
        }
        if (newBarAdded || volumeHistoryRef.current.length > 0) {
          ctx.clearRect(0, 0, canvasWidth, canvasHeight);
          ctx.fillStyle = 'black';

          for (let i = 0; i < volumeHistoryRef.current.length; i++) {
            const volume = volumeHistoryRef.current[i];
            const barHeight = volume * canvasHeight * 0.9;
            const finalBarHeight = Math.max(barHeight, 1);
            const y = (canvasHeight - finalBarHeight) / 2;
            drawRoundedRect(
              i * (barWidth + BAR_GAP),
              y,
              barWidth,
              finalBarHeight,
              BAR_RADIUS
            );
          }
        }
      };

      animationRef.current = requestAnimationFrame(draw);

      return () => {
        cancelAnimationFrame(animationRef.current);
        source.disconnect();
        analyser.disconnect();
        audioContext.close();
      };
    }
  }, [mediaStream]);


  function StartRecording() {
    recording = true;
    setStartRec(true);
    setAudio(null);
    setBlob(null);
    volumeHistoryRef.current = [];

    if (canvasref.current) {
      canvasref.current.getContext('2d').clearRect(0, 0, canvasref.current.width, canvasref.current.height);
    }

    navigator.mediaDevices.getUserMedia({
      audio: true,
      video: false
    }).then((mediaObj: any) => {
      const MediaRecord: any = new MediaRecorder(mediaObj);
      setMediaRec(MediaRecord);
      setMediaStream(mediaObj);
      MediaRecord.start();

      MediaRecord.ondataavailable = (e: any) => {
        chunks.push(e.data);
      }

      MediaRecord.onstop = () => {
        if (recording) {
          const blob1: any = new Blob(chunks, { type: "audio/mpeg" });
          setBlob(blob1);
          chunks = [];
          const url: any = URL.createObjectURL(blob1);
          setAudio(url);
          if (intervalRef.current) {
            clearInterval(intervalRef.current);
          }
        }
      }

    }).catch(err => {
      console.error("Error accessing microphone:", err);
      setStartRec(false);
      if (intervalRef.current) clearInterval(intervalRef.current);
    });

    setElapsedTime(0);
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = setInterval(() => {
      setElapsedTime((prev: any) => prev + 1);
    }, 1000);
  }

  function CancelRecord() {
    recording = false;
    if (mediaRec && mediaRec.state !== 'inactive') mediaRec.stop();
    if (mediaStream) mediaStream.getTracks().forEach((tracks: any) => {
      tracks.stop()
    });

    setMediaRec(null);
    setMediaStream(null);
    setAudio(null);
    setBlob(null);
    setStartRec(false);
    if (intervalRef.current) clearInterval(intervalRef.current);
    volumeHistoryRef.current = [];

    if (canvasref.current) {
      canvasref.current.getContext('2d').clearRect(0, 0, canvasref.current.width, canvasref.current.height);
    }
  }

  function StopRecord() {
    if (mediaStream) mediaStream.getTracks().forEach((tracks: any) => {
      tracks.stop()
    });
    if (mediaRec && mediaRec.state !== 'inactive') mediaRec.stop();
    setMediaStream(null);
  }


  return (
    <div className="w-screen h-screen flex justify-center items-center">
      {
        !startRec && !audio ?
          <button onClick={StartRecording} className="flex items-center font-medium bg-blue-700 text-white shadow-md hover:bg-blue-600 active:shadow-none px-8 py-2 rounded-md">
            <FaMicrophone />
            Start Recording
          </button>
          :
          <div className="flex flex-col gap-3 items-center">
            {
              audio ?
                <AudioPlayer audioFile={URL.createObjectURL(blob)} setAudio={setAudio} setStartRec={setStartRec} />
                :
                <div className="flex items-center flex-col sm:flex-row gap-10">
                  <div className="flex items-center gap-3">
                    <div style={{ fontSize: 24, fontWeight: 'bold' }}>{formatTime(elapsedTime)}</div>
                    {
                      mediaStream && <canvas ref={canvasref} className="w-[200px] h-[50px]"></canvas>
                    }
                  </div>
                  <div className="flex items-center gap-3">
                    <button onClick={StopRecord} className="rounded-full active:bg-transparent hover:bg-zinc-200 p-1">
                      <BiStopCircle color="red" size={25} />
                    </button>
                    <button onClick={CancelRecord} className="rounded-full active:bg-transparent hover:bg-zinc-200 p-1">
                      <TiTimes size={25} />
                    </button>
                  </div>
                </div>
            }
          </div>
      }
    </div>
  )
}

export default App