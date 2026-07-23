import "../assets/css/Interview.css"
import { APP_CONSTANT } from "../util/constant";
import aiSpeakingGif from "../assets/gifs/ai-speaking.gif";
import youSpeakingGif from "../assets/gifs/you-speaking.gif";

const Interview = ({ skipQuestion, endInterview, status, question, transcript }) => {
    const aiSpeaking = status === APP_CONSTANT.ASKING;
    const youSpeaking = status === APP_CONSTANT.LISTENING;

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

        {/* col3 : your mic image */}
        <div className="interview-column">
            <div className={`candidate-section ${youSpeaking ? "active" : ""}`}>
                <img
                    src={youSpeakingGif}
                    alt="You speaking"
                    className="speaking-gif"
                />
                <h2>You</h2>
                <h2>You</h2>
                <p className="caption-text">{youSpeaking ? (transcript || "Listening...") : ""}</p>   
            </div>
        </div>

    </div>
    </>
}
export default Interview;