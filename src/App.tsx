import { FaMicrophone } from "react-icons/fa"
import AudioPlayer from "./Component/AudioPlayer"
import { useState } from "react"
import { BiStopCircle } from "react-icons/bi";
import { TiTimes } from "react-icons/ti";


function App() {

  const [mediaRec, setMediaRec] = useState<any>(null);
  const [mediaStream, setMediaStream] = useState<any>(null);
  const [blob, setBlob] = useState<any>(null);
  const [audio, setAudio] = useState(null);
  const [startRec, setStartRec] = useState(false);

  let chunks: any = [];
  let recording: boolean = true;

  function StartRecording() {
    recording = true;
    setStartRec(true);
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
        }
      }

    })
  }

  function CancelRecord() {
    recording = false;
    mediaRec.stop();
    mediaStream.getTracks().forEach((tracks: any) => {
      tracks.stop()
    });
    setMediaRec("");
    setMediaStream("");
    setAudio(null);
  }

  function StopRecord() {
    mediaRec.stop();
    mediaStream.getTracks().forEach((tracks: any) => {
      tracks.stop()
    });
  }

  return (
    <div className="w-screen h-screen flex justify-center items-center">
      {
        !startRec ?
          <button onClick={StartRecording} className="flex items-center font-medium bg-blue-700 text-white shadow-md hover:bg-blue-600 active:shadow-none px-8 py-2 rounded-md">
            <FaMicrophone />
            Record
          </button>
          :
          <>
            {
              audio ?
                <AudioPlayer audioFile={URL.createObjectURL(blob)} /> :
                <div className="flex items-center gap-10">
                  <button onClick={StopRecord} className="rounded-full active:bg-transparent hover:bg-zinc-200 p-1">
                    <BiStopCircle color="red" size={25} />
                  </button>
                  <button onClick={CancelRecord} className="rounded-full active:bg-transparent hover:bg-zinc-200 p-1">
                    <TiTimes size={25} />
                  </button>
                </div>
            }
          </>
      }
    </div>
  )
}

export default App