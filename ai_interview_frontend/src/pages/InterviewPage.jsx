// import { useState , useEffect} from "react";
// import { APP_CONSTANT } from "../util/constant";
// import StartInterview from "../components/StartInterview";  
// import { submitAPI, reportAPI,endInterviewAPI} from "../services/interview";
// import { playAudio } from "../util/audio";
// import Interview from "../components/interview";
// import { useSpeechToText } from "../hooks/useSpeechToText";
// import Report from "../components/Report";
// import "../assets/css/InterviewPage.css"

// import React from "react";

// const InterviewPage = () => {

//     const [sessionId, setSessionId] = useState(null);
//     const [status, setStatus] = useState(APP_CONSTANT.IDLE);
//     const [question, setQuestion] = useState("");
//     const [report, setReport] = useState("");
//     const [loading,setLoading] = useState(false);

//     const onAutoSubmit = async (finalText) => {
//         stopListening();
//      if (!finalText) return;
     
//      const payload = {
//          "session_id": sessionId,
//          "answer": finalText,
//          "skip": false
//      };
//      const data = await submitAPI(payload);

//         if (!data) {
//         console.error('Failed to submit answer');
//         return;
//         }

//      if(data.interviewEnded){
//         //generate report
//         finishInterview(data.report);
//      }else{
//         //fetch next question
//         setQuestion(data.nextQuestion);
//         setStatus(APP_CONSTANT.ASKING);
//      }
//     }

//     const {startListening, stopListening} = useSpeechToText(onAutoSubmit);

//     const finishInterview = async (report) => {
//         setLoading(true);
//         setStatus(APP_CONSTANT.COMPLETED);
//         const data = await reportAPI(sessionId);
        
//         if(!data)return;  
    
//         setReport(data.result);
//         setLoading(false);
//     }

//     const skipQuestion = async () => {
//         stopListening();
//         const payload = {
//             "session_id": sessionId,
//             "answer": "",
//             "skip": true
//         };
//         const data = await submitAPI(payload);

//         if (!data) {
//             console.error('Failed to submit answer');
//             return;
//         }

//         if(data.interviewEnded){
//             //generate report
//             finishInterview(data.report);
//         }else{
//             //fetch next question
//             setQuestion(data.nextQuestion);
//             setStatus(APP_CONSTANT.ASKING);
//         }
//     }

//     const endInterview = async () => {
//         stopListening();
//         await endInterviewAPI(sessionId);
//         await finishInterview();
//     }

//     useEffect(() => {
//         if (status === APP_CONSTANT.ASKING && question) {
//             // Play the question using text-to-speech
//             playAudio(question, () => {
//                 // Handle completion of question audio
//                 setStatus(APP_CONSTANT.LISTENING);

//                 //to sppech to text
//                 startListening();
//             })
//         }
//     }, [status, question]);

//     const startInterview =  async (data, session_id) => {
//         setLoading(true);
//         try {
//             // const data = await startInterviewAPI();

//             setSessionId(session_id);
//             setQuestion(data.firstQuestion);
//             setStatus(APP_CONSTANT.INTRO);


//         // play text to speech for intro

//             const introText = data.introText;
//             playAudio(introText, () => {
//                 // Handle completion of intro audio
//                 setLoading(false);
//                 setStatus(APP_CONSTANT.ASKING);
//             });
//         } catch (error) {
//             console.error('Error starting interview:', error);
//         }
//     };

//     return <> 

//         {loading && <div className="loader"></div>}
//         { status === APP_CONSTANT.IDLE && <StartInterview onClick={startInterview} /> }
//         { (status === APP_CONSTANT.ASKING || status === APP_CONSTANT.LISTENING) && <Interview skipQuestion={skipQuestion} endInterview={endInterview} /> }
//         { status === APP_CONSTANT.COMPLETED && <Report report ={report}/>}
//     </>
// };




// export default InterviewPage;


import { useState , useEffect} from "react";
import { APP_CONSTANT } from "../util/constant";
import StartInterview from "../components/StartInterview";  
import { submitAPI, reportAPI,endInterviewAPI} from "../services/interview";
import { playAudio } from "../util/audio";
import Interview from "../components/interview";
import { useSpeechToText } from "../hooks/useSpeechToText";
import Report from "../components/Report";
import "../assets/css/InterviewPage.css"

import React from "react";

const InterviewPage = () => {

    const [sessionId, setSessionId] = useState(null);
    const [status, setStatus] = useState(APP_CONSTANT.IDLE);
    const [question, setQuestion] = useState("");
    const [report, setReport] = useState("");
    const [loading,setLoading] = useState(false);

    const onAutoSubmit = async (finalText) => {
        stopListening();
     if (!finalText) return;
     
     const payload = {
         "session_id": sessionId,
         "answer": finalText,
         "skip": false
     };
     const data = await submitAPI(payload);

        if (!data) {
        console.error('Failed to submit answer');
        return;
        }

     if(data.interviewEnded){
        //generate report
        finishInterview(data.report);
     }else{
        //fetch next question
        setQuestion(data.nextQuestion);
        setStatus(APP_CONSTANT.ASKING);
     }
    }

    const {startListening, stopListening} = useSpeechToText(onAutoSubmit);

    const finishInterview = async (report) => {
        setLoading(true);
        setStatus(APP_CONSTANT.COMPLETED);
        const data = await reportAPI(sessionId);
        
        if(!data)return;  
    
        setReport(data.result);
        setLoading(false);
    }

    const skipQuestion = async () => {
        stopListening();
        const payload = {
            "session_id": sessionId,
            "answer": "",
            "skip": true
        };
        const data = await submitAPI(payload);

        if (!data) {
            console.error('Failed to submit answer');
            return;
        }

        if(data.interviewEnded){
            //generate report
            finishInterview(data.report);
        }else{
            //fetch next question
            setQuestion(data.nextQuestion);
            setStatus(APP_CONSTANT.ASKING);
        }
    }

    const endInterview = async () => {
        stopListening();
        await endInterviewAPI(sessionId);
        await finishInterview();
    }

    useEffect(() => {
        if (status === APP_CONSTANT.ASKING && question) {
            // Play the question using text-to-speech
            playAudio(question, () => {
                // Handle completion of question audio
                setStatus(APP_CONSTANT.LISTENING);

                //to sppech to text
                startListening();
            })
        }
    }, [status, question]);

    const startInterview =  async (data, session_id) => {
        setLoading(true);
        try {
            // const data = await startInterviewAPI();

            setSessionId(session_id);
            setQuestion(data.firstQuestion);
            setStatus(APP_CONSTANT.INTRO);


        // play text to speech for intro

            const introText = data.introText;
            playAudio(introText, () => {
                // Handle completion of intro audio
                setLoading(false);
                setStatus(APP_CONSTANT.ASKING);
            });
        } catch (error) {
            console.error('Error starting interview:', error);
        }
    };

    return <> 

        {loading && <div className="loader"></div>}
        { status === APP_CONSTANT.IDLE && <StartInterview onClick={startInterview} /> }
        { (status === APP_CONSTANT.ASKING || status === APP_CONSTANT.LISTENING) && <Interview skipQuestion={skipQuestion} endInterview={endInterview} status={status} /> }
        { status === APP_CONSTANT.COMPLETED && !loading && report && <Report report ={report}/>}
    </>
};




export default InterviewPage;

