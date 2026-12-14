# Call Sheet: requirements

## Problem
A call sheet tells everyone on a film shoot where to be and when. Today it is often a PDF or a spreadsheet that is hard to read on a phone. This app is the smallest useful version: one shoot day, entered in a couple of minutes, readable by anyone on a phone through a link.

## Users
| User | Need |
| --- | --- |
| Assistant director (creates the sheet) | Enter the day, scenes and cast quickly, fix mistakes, send one link |
| Cast and crew (reads the sheet) | Open a link on a phone, see where to be and when, no sign-in |

## Scope
| Feature | Behaviour |
| --- | --- |
| Shoot day | Date, location and general call time. All three are shown at the top of the sheet. |
| Scenes | Each scene has a scene number (text, so 12A works), a short description and a time. Rows can be added, edited and deleted. |
| Cast | Each cast row has a name, a character and a call time. Rows can be added, edited and deleted. |
| Call sheet view | Read-only, phone-first. Cast and scenes are two swipeable sections, each sorted by time. Rows without a time go last. |
| Saving | Every change is saved to the browser (localStorage) straight away. No sign-in, no backend database. |
| Share link | The whole sheet is compressed into the link itself, so the link opens the same sheet on any phone. A person who opens a shared link sees it read-only and can make their own editable copy. |
| Print | The sheet view has a print style: white page, black text, no glass effects, both sections on paper. |
| Fill from text | Paste a scene list as plain text. A rule-based parser reads it first. If the parser cannot read every line, the app asks an AI model through a serverless function. If the AI is not set up or fails, the parser result is kept and the app says which lines it could not read. |

## Fill from text: how it works
1. The parser reads each line and looks for a scene number, a time and a description, in any order. Example lines it reads: `Sc 12A | Rooftop chase | 2:30 PM`, `08:00 Scene 4 Market crowd`, `3. INT. KITCHEN, Ravi argues 09:30`.
2. If every non-empty line was read, the scenes are added. No network call.
3. If some lines were not read, the app sends the full text to `/api/parse`.
4. `/api/parse` calls any OpenAI-compatible chat endpoint with one tool, `fill_scenes`, and asks the model to call it. Using tool calling means the model fills a fixed form (scene number, description, time) instead of writing free text, so the output can be validated.
5. The server validates every scene (number present, time as HH:MM) before returning it.

Model provider is set by environment variables, so a self-hosted model works without code changes:

| Variable | Meaning | Example |
| --- | --- | --- |
| `LLM_BASE_URL` | Base URL of an OpenAI-compatible API | `https://api.openai.com/v1`, `http://my-server:11434/v1` (Ollama), a vLLM server |
| `LLM_API_KEY` | API key, kept on the server only | |
| `LLM_MODEL` | Model name | `gpt-4o-mini`, `llama3.1` |

If `LLM_BASE_URL` or `LLM_MODEL` is missing, the endpoint answers 501 and the app falls back to the parser.

## Data model
```ts
type CallSheet = {
  day: { date: string; location: string; generalCall: string } // date YYYY-MM-DD, time HH:MM
  scenes: { id: string; number: string; description: string; time: string }[]
  cast: { id: string; name: string; character: string; callTime: string }[]
}
```

## Edge cases
| Case | Behaviour |
| --- | --- |
| Empty sheet | Sheet view shows what to add and a button back to the editor. |
| Row without a time | Shown at the end of its section, marked "No time set". |
| Broken or edited share link | The app shows "This link could not be read" and opens the editor. |
| Shared link opened on the creator's phone | Opens read-only; "Make a copy to edit" replaces the local sheet only after a confirm. |
| Very long scene list in the link | Links stay short enough for chat apps up to roughly 100 rows thanks to compression. Not tested beyond that. |

## Out of scope
Multiple shoot days, crew departments, weather, nearest hospital, night shoots that run past midnight, sign-in, real-time collaboration.

## Success check
A person who has never seen the app can enter a day with 5 scenes and 4 cast members, send the link, and the receiver can read their call time on a phone within 10 seconds of opening it.
