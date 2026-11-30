import React from "react";
import { useCurrentFrame } from "remotion";

export type SubtitleCue = {
  start: number; // in seconds
  end: number;   // in seconds
  text: string;
};

// Apollo 11 Narration cues (English timing aligned to audio-all/apollo-11.wav)
export const APOLLO11_CUES: SubtitleCue[] = [
  { start: 0.0, end: 4.5, text: "THE COMPUTER THAT ALMOST CRASHED THE MOON LANDING" },
  { start: 4.5, end: 9.5, text: "July 20, 1969. Apollo 11 begins its descent to the Moon." },
  { start: 9.5, end: 15.0, text: "Neil Armstrong and Buzz Aldrin are three minutes from touching down." },
  { start: 15.0, end: 18.2, text: "Suddenly, the guidance computer screams." },
  { start: 18.3, end: 22.0, text: "PROGRAM ALARM: 1202!" },
  { start: 22.0, end: 27.5, text: "In Houston, controllers stare at the numbers. What is 1202?" },
  { start: 27.5, end: 32.5, text: "Jack Garman remembers his checklist: Executive overflow." },
  { start: 32.6, end: 36.5, text: "Another alarm flashes: 1201!" },
  { start: 36.5, end: 41.8, text: "The radar is flooding the CPU with unnecessary data." },
  { start: 41.9, end: 46.5, text: "Armstrong grabs manual control as boulders block the landing site." },
  { start: 46.6, end: 49.0, text: "60 SECONDS OF FUEL REMAINING." },
  { start: 49.1, end: 51.7, text: "Luckily, Margaret Hamilton designed the software to prioritize." },
  { start: 51.8, end: 56.5, text: "It dropped low priority tasks and kept the thrusters firing." },
  { start: 56.5, end: 62.0, text: "Like a juggler dropping the soft balls to keep the knives in the air." },
  { start: 62.0, end: 67.5, text: "With only 25 seconds of fuel left in the tank..." },
  { start: 67.5, end: 72.0, text: "Dust kicks up under the lunar module." },
  { start: 72.0, end: 77.0, text: "CONTACT LIGHT. The Eagle has landed." },
  { start: 77.0, end: 84.9, text: "Saved by smart software and cool heads under pressure." }
];

export const Subtitles: React.FC<{ cues?: SubtitleCue[]; fps?: number }> = ({ cues = APOLLO11_CUES, fps = 30 }) => {
  const frame = useCurrentFrame();
  const time = frame / fps;

  const current = cues.find((c) => time >= c.start && time < c.end);
  if (!current) return null;

  return (
    <div
      style={{
        position: "absolute",
        bottom: 240,
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        padding: "0 40px",
        zIndex: 9999,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          fontFamily: "'Poppins', 'Montserrat', -apple-system, sans-serif",
          fontWeight: 900,
          fontSize: 44,
          lineHeight: 1.25,
          color: "#FFE81F",
          textAlign: "center",
          textTransform: "uppercase",
          letterSpacing: "1.5px",
          textShadow: `
            -3px -3px 0 #000,
             3px -3px 0 #000,
            -3px  3px 0 #000,
             3px  3px 0 #000,
             0px  6px 14px rgba(0,0,0,0.95)
          `,
          padding: "14px 28px",
          borderRadius: "18px",
          backgroundColor: "rgba(10, 10, 15, 0.65)",
          border: "2px solid rgba(255, 232, 31, 0.4)",
          boxShadow: "0 10px 30px rgba(0, 0, 0, 0.7)",
          maxWidth: "880px",
          wordWrap: "break-word",
        }}
      >
        {current.text}
      </div>
    </div>
  );
};
