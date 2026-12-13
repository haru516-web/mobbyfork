import { blocked, providerError } from "./_matsuru-gemini.js";
import { truncateText } from "./line-ai/_text.js";
import { replySchema } from "./_matsuru-memory.js";

const model = "gpt-6-luna";
const effort = "low";
export const modelLabel = model + " " + effort;

// Only the shared developer instructions are cacheable. Keep even long-lived
// memories on the user side of the boundary, without LINE IDs or source hashes.
function turnInput(system, history, reference, message, image) {
  return [
    { role: "developer", content: [
      { type: "input_text", text: system, prompt_cache_breakpoint: { mode: "explicit" } }
    ] },
    ...history.slice(-12)
      .filter(item => item?.role === "user" || item?.role === "assistant")
      .map(item => ({ role: item.role, content: truncateText(item.text, 500) }))
      .filter(item => item.content),
    { role: "user", content: [
      { type: "input_text", text: reference + "\n今回の発言は次のパートです。\n" },
      ...(image ? [{type:"input_image", image_url:image, detail:"auto"}] : []),
      { type: "input_text", text: message }
    ] }
  ];
}

export async function generateOpenAITurn({ system, message, history, reference, image },timeout=14000) {
  const apiKey = process.env.MATSURU_OPENAI_API_KEY?.trim();
  if (!apiKey) throw new Error("missing Matsuru credential");
  const response = await fetch("https://api.openai.com/v1/responses", {
    method: "POST", redirect: "error", signal: AbortSignal.timeout(timeout),
    headers: { Authorization: "Bearer " + apiKey, "Content-Type": "application/json" },
    body: JSON.stringify({
      model, store: false,
      reasoning: { effort },
      text: {
        verbosity: "low",
        format: { type: "json_schema", name: "matsuru_turn", strict: true, schema: replySchema }
      },
      max_output_tokens: 1600,
      prompt_cache_key: "matsuru-chat-v1",
      prompt_cache_options: { mode: "explicit" },
      input: turnInput(system, history, reference, message, image)
    })
  });
  if (!response.ok) {
    return providerError(response);
  }

  const result = await response.json();
  if (result.incomplete_details?.reason==="content_filter" || result.output?.some(item=>item.content?.some(p=>p.type==="refusal"))) throw blocked();
  if (result.status !== "completed") throw new Error("incomplete turn");
  const final = result.output?.findLast(item => item.type === "message" && item.role === "assistant" &&
    item.status === "completed" && item.phase !== "commentary");
  const parts = final?.content;
  if (parts?.length !== 1 || parts[0].type !== "output_text") throw new Error("missing reply");
  return JSON.parse(parts[0].text);
}
