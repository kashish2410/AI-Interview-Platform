import { useState, useRef, useEffect } from "react";
import "../assets/css/Interview.css"
import { APP_CONSTANT } from "../util/constant";
import aiSpeakingGif from "../assets/gifs/ai-speaking.gif";
import youSpeakingGif from "../assets/gifs/you-speaking.gif";

const Interview = ({ skipQuestion, endInterview, status, question, transcript }) => {
    const aiSpeaking = status === APP_CONSTANT.ASKING;
    const youSpeaking = status === APP_CONSTANT.LISTENING;

    const [videoOn, setVideoOn] = useState(false);
    const [videoError, setVideoError] = useState("");
    const videoRef = useRef(null);
    const streamRef = useRef(null);

    const stopStream = () => {
        streamRef.current?.getTracks().forEach(track => track.stop());
        streamRef.current = null;
    }

    const toggleVideo = async () => {
        if (videoOn) {
            stopStream();
            setVideoOn(false);
            return;
        }

        try {
            setVideoError("");
            const stream = await navigator.mediaDevices.getUserMedia({ video: true });
            streamRef.current = stream;
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
            }
            setVideoOn(true);
        } catch (error) {
            console.error("Camera access error:", error);
            setVideoError("Camera access denied or unavailable.");
        }
    }

    // Stop the camera if the interview ends/unmounts while video is on
    useEffect(() => {
        return () => stopStream();
    }, []);

    return<>
    <div className="interview-container">
        {/* col1 : AI BOT */}
        <div className="interview-column">
            <div className={`bot-section ${aiSpeaking ? "active" : ""}`}>
                <img
                    src={aiSpeakingGif}
                    alt="AI speaking"
                    className="speaking-gif"
                />
                <h2>AI Interviewer</h2>
                <p className="caption-text">{question || "..."}</p>
            </div>
        </div>

        {/* col2 : buttons */}
        <div className="interview-column controls-section">
            <button onClick={skipQuestion} className="control-btn skip-btn">Skip Question</button>
            <button onClick={endInterview} className="control-btn end-btn">End Interview</button>
        </div>

        {/* col3 : your mic image / webcam */}
        <div className="interview-column">
            <div className={`candidate-section ${youSpeaking ? "active" : ""}`}>
                <button
                    type="button"
                    className="video-toggle-btn"
                    onClick={toggleVideo}
                    title={videoOn ? "Turn camera off" : "Turn camera on"}
                >
                    {videoOn ? "Camera Off" : "Camera On"}
                </button>

                <div className="candidate-visual">
                    <video
                        ref={videoRef}
                        autoPlay
                        muted
                        playsInline
                        className="candidate-video"
                        style={{ display: videoOn ? "block" : "none" }}
                    />
                    {!videoOn && (
                        <img
                            src={youSpeakingGif}
                            alt="You speaking"
                            className="speaking-gif"
                        />
                    )}
                </div>

                <h2>You</h2>
                {videoError && <p className="video-error-text">{videoError}</p>}
                <p className="caption-text">{youSpeaking ? (transcript || "Listening...") : ""}</p>
            </div>
        </div>

    </div>
    </>
}
export default Interview;