import { useEffect, useRef, useState } from "react";
import { FaDownload, FaPause, FaPlay, FaTrash, FaVolumeDown, FaVolumeMute, FaVolumeUp } from "react-icons/fa"
import WaveSurfer from "wavesurfer.js";


const FormWaveSurfOptions = (ref: any) => ({
    container: ref,
    waveColor: "#ccc",
    progressColor: "#0178ff",
    cursorColor: "transparent",
    responsive: true,
    height: 20,
    normalize: true,
    backend: "WebAudio",
    barWidth: 2,
    barGap: 3
});


function formatTime(seconds: any) {
    let date: any = new Date(seconds);
    date.setSeconds(seconds);
    return date.toISOString().substr(14, 5);
}



function AudioPlayer({ audioFile, setAudio, setStartRec }: any) {

    const waveformRef = useRef<any>(null);
    const wavesurfRef = useRef<any>(null);
    const [playing, setPlaying] = useState<boolean>(false);
    const [Volume, setVolume] = useState<any>(0.5);
    const [muted, setMuted] = useState<boolean>(false);
    const [duration, setDuration] = useState<any>(0);
    const [currentTime, setCurrentTime] = useState<any>(0);


    useEffect(() => {
        const options: any = FormWaveSurfOptions(waveformRef.current);
        wavesurfRef.current = WaveSurfer.create(options);
        wavesurfRef.current.load(audioFile);
        wavesurfRef.current.on("ready", () => {
            setVolume(wavesurfRef.current.getVolume());
            setDuration(wavesurfRef.current.getDuration());
        });
        wavesurfRef.current.on("audioprocess", () => {
            setCurrentTime(wavesurfRef.current.getCurrentTime());
        });

        return () => {
            wavesurfRef.current.un("audioprocess");
            wavesurfRef.current.un("ready");
            wavesurfRef.current.destroy();
        };

    }, []);

    function HandlePlay() {
        setPlaying(!playing);
        wavesurfRef.current.playPause();
    }
    const handleVolumeChange = (newVolume: any) => {
        setMuted(newVolume == 0);
        wavesurfRef.current.setVolume(newVolume);
        setVolume(newVolume);
    };

    const handleVolumeDown = () => {
        handleVolumeChange(Math.min(Volume - 0.1, 1));
    };

    const handleVolumeUp = () => {
        handleVolumeChange(Math.max(Volume + 0.1, 1));
    };

    const handleVolumeMute = () => {
        handleVolumeChange(0);
    };


    function Download() {
        const link: any = document.createElement("a");
        link.href = audioFile;
        link.download = 'myrecord.mp3';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    return (
        <div className="flex flex-col gap-2 justify-center items-center">
            <div className="px-4 py-4 rounded-md shadow-md border border-zinc-200 bg-white flex flex-col md:flex-row gap-2 items-center">
                <div className="px-2 w-[300px] md:w-[220px]" ref={waveformRef}>
                </div>
                <div className="flex gap-2 items-center">
                    <button onClick={HandlePlay} className=" hover:bg-zinc-200 active:bg-transparent p-2 rounded-full">
                        {
                            !playing ? <FaPlay /> : <FaPause />
                        }
                    </button>
                    <div>
                        <span>
                            {formatTime(duration)}/{formatTime(currentTime)}
                        </span>
                    </div>
                    <button onClick={handleVolumeMute} className={`${muted ? "text-black" : "text-zinc-400"} hover:bg-zinc-200 active:bg-transparent p-2 rounded-full`}>
                        <FaVolumeMute />
                    </button>
                    <button onClick={handleVolumeDown} className="hover:bg-zinc-200 active:bg-transparent p-2 rounded-full">
                        <FaVolumeDown />
                    </button>
                    <button onClick={handleVolumeUp} className="hover:bg-zinc-200 active:bg-transparent p-2 rounded-full">
                        <FaVolumeUp />
                    </button>
                    <button onClick={Download} className="hover:bg-zinc-200 active:bg-transparent p-2 rounded-full"><FaDownload /></button>
                </div>
            </div>
            <button onClick={() => { setStartRec(false); setAudio(null) }} className="bg-white shadow-md px-6 py-2 rounded-md">
                <FaTrash />
            </button>
        </div>
    )
}

export default AudioPlayer