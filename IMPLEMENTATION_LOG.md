# Nuclear Combo Valentine App — Implementation Log

A complete breakdown of the "Nuclear Combo" Valentine's experience: a 3-act interactive web app designed to troll, test, and then emotionally ambush the user.

## 🏗️ Core Architecture
- **Framework**: Next.js 16 (App Router)
- **Styling**: Tailwind CSS v4 (Glassmorphism, dark gradient theme)
- **Animations**: Framer Motion (page transitions, heart pulse, physics)
- **Effects**: canvas-confetti (celebrations)
- **State**: React Context (`AppContext.tsx`) managing flow across 3 acts

---

## 🎭 The 3-Act Structure

### 16. Act 1: The Hook (Run-Away Button)
**Goal**: Engage the user with chaos and impossibility.
- **Heart Animation**: pulsing 💖 CSS/Framer animation.
- **Run-Away Logic**: The "NO" button flees on hover/click.
  - **Freeze-Teleport**: Freezes for 300ms before jumping to a random position.
  - **Text Swap Trick**: Occasionally flashes "YES 💕" for 150ms to confuse the user.
- **Screen Reactions**: Dynamic text updates based on failed attempts:
  - *"Think again! 😤"*
  - *"WHY ARE YOU CHASING IT?? 😭"*
- **Off-Screen Detection**: If the button flies too close to the edge/off-screen:
  - Text changes to: *"NO button just left the chat 💀 guess you're mine now 😈"*
- **The Trap (Endgame)**:
  - After **6 attempts**, the NO button disappears.
  - Replaced by a **second YES button** (YES 💕 + YES 💖).
  - Message: *"Oops… looks like it's YES or YES 😏"*
- **Celebration**:
  - Clicking YES triggers a mini-confetti burst + **"Ta-Da!"** sound (Web Audio API).
  - Big "I KNEW IT!" text appears before auto-advancing (2.2s delay).

### 2. Act 2: The Fake Test
**Goal**: Lower defenses with humor and fake "science".
- **5 Fun Questions**: Emoji-based compatibility quiz.
  - *Example: "If I were a snack, I'd be…?"*
- **Fake Analysis Loader**:
  - Spinning "🔬" loader.
  - Pseudo-scientific text: *"Scanning emotional wavelengths…", "Recalibrating feelings…"*
  - Fake decimal precision progress bar.

### 3. Act 3: The Emotional Ambush
**Goal**: The payoff — tears and shares.
- **Voice Overlay**:
  - **Generating State**: Shows "✨ Crafting something special…" while AI generates text.
  - **Ready State**: "🔊 Tap to hear the result".
- **AI-Powered Message (OpenRouter)**:
  - Fetches unique text from `qwen/qwen3-vl-235b-a22b-thinking` via `/api/generate`.
  - **Prompt Engineering**: Uses hardcoded "gold standard" examples to guide tone (emotional, no cheese, no em-dashes).
  - Falls back to hardcoded text if API fails.
- **The Reveal**:
  - 99.97% Compatibility Score (Fake "International Love Association™" certified).
  - **Staggered Text**: Lines fade in one by one.
  - **Voice Narration**: Uses browser `SpeechSynthesis` to read the text (starts mid-text for dramatic effect).
  - **Confetti + Sound**: Big confetti explosion + "Ta-Da!" sound on reveal.
- **Viral Sharing**:
  - Share button copies/shares text: *"This app embarrassed me 😭 try it yourself → [URL]"*.
  - "More Confetti" button (because why not).

---

## 🔊 Sound Design (Web Audio API)
- **Zero Assets**: No MP3 files used.
- **Synthesized SFX**:
  - `playCelebrationSound()`: Creates a happy C-E-G-C (major chord) arpeggio using oscillators.
  - Plays on: YES click (Act 1), Result Reveal (Act 3), More Confetti button.

## 🤖 AI Integration
- **Route**: `/api/generate`
- **Model**: `qwen/qwen3-vl-235b-a22b-thinking` (via OpenRouter).
- **Security**: API key stored in server-side environment variables (`OPENROUTER_API_KEY`).
- **Safety**: Em-dashes stripped to ensure clean TTS reading.

## 🛠️ Tech Highlights
- **Layout**: `layout.tsx` with **Outfit** font and SEO metadata.
- **Global CSS**: Dark gradients, `glow-card` utility, and custom keyframes (`pulse-heart`, `shimmer`, `float`).
- **Particles**: Background floating emojis (`FloatingParticles.tsx`) for ambiance.
- **Modes**: Toggles between **Valentine** 💘 and **Birthday** 🎂 themes.

---

### Final Verdict
A 100% client-side feeling app (with server-side AI supercharging) that moves from **Troll → Fun → Heartfelt** in <2 minutes. Ready to ship. 🚀
