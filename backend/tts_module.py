import pyttsx3
import time

class TextToSpeech:
    def __init__(self):
        self.engine = pyttsx3.init()
        
        voices = self.engine.getProperty('voices')
        for voice in voices:
            if "female" in voice.name.lower() or "zira" in voice.name.lower():
                self.engine.setProperty('voice', voice.id)
                break
        
        self.engine.setProperty('rate', 150)
        
    def speak(self, text):
        """Convert text to speech and play"""
        print(f"🔊 Assistant: {text}")
        self.engine.say(text)
        self.engine.runAndWait()
        
        word_count = len(text.split())
        estimated_duration = word_count / 2.5
        time.sleep(max(1, estimated_duration * 0.3))