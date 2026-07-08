
export const playAudio = (text, onEnd) => {
    if(!window.speechSynthesis) {
        console.error('Speech synthesis not supported in this browser.');
        onEnd?.();
        return;
    }

    let utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = 1; // Speed of speech
    utterance.pitch = 1; // Pitch of speech
    utterance.volume = 1; // Volume of speech

    utterance.onend = () => {
       onEnd?.();
    }

    window.speechSynthesis.cancel(); // Cancel any ongoing speech
    window.speechSynthesis.speak(utterance);

};