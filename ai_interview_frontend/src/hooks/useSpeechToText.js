import { useState , useEffect, useRef } from "react";


export const useSpeechToText = (onSilence) => {
    const recognitionRef = useRef("");
    const silenceTimeRef = useRef("");
    const onSilenceRef = useRef(onSilence);
    const transcriptRef = useRef("");
    const [transcript,setTranscript] = useState("");
    const isListeningRef = useRef(false);
    const [interimText, setInterimText] = useState("");

    useEffect(() => {
        onSilenceRef.current = onSilence;
    }, [onSilence]);

    useEffect(() => {
        transcriptRef.current = transcript;
    }, [transcript]);

    const startListening = () => {
            setTranscript("");
            setInterimText("");
            transcriptRef.current = "";

        const speechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

        if(!speechRecognition) {
            console.error("Speech recognition not supported in this browser.");
            return;
        }

        const recognition = new speechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        recognition.onresult = (event) => {
            let interimTranscript = "";
            let finalText = "";

            for (let i = event.resultIndex; i < event.results.length; ++i) {
                const result = event.results[i];
                const transcript = result[0].transcript;
                if (result.isFinal) {
                    finalText += transcript;
                } else {
                    interimTranscript += transcript;
                } 
            }  

            if(finalText) {
                setTranscript(prev => (prev + " " + finalText).trim());
                setInterimText("");
            } else {
                setInterimText(interimTranscript);
            }

            if(finalText || interimTranscript) {
                resetSilenceTimer();
            }
        };

        recognition.onerror = (error) => {
            console.error("Speech recognition error:", error);
        }

        recognition.onstart = () => console.log("Recognition started");

        recognition.onend = () => {
            console.log("Recognition ended, isListeningRef:", isListeningRef.current);
            if (isListeningRef.current) {
                recognition.start(); // restart if we didn't intentionally stop it
            }
        };

        isListeningRef.current = true;

        recognition.start();
        recognitionRef.current = recognition;

    };

    const resetSilenceTimer = () => {

        clearTimeout(silenceTimeRef.current);

        silenceTimeRef.current = setTimeout(() => {
            onSilenceRef.current(transcriptRef.current);
        }, 3000);
    }

    const stopListening = () => {
        isListeningRef.current = false;
        recognitionRef.current?.stop();
        clearTimeout(silenceTimeRef.current);
        setInterimText("");
    }

    const liveTranscript = (transcript + " " + interimText).trim();

    return { startListening, stopListening, resetSilenceTimer, liveTranscript};

};