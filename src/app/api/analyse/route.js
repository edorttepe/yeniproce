import Anthropic from "@anthropic-ai/sdk";
const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export async function POST(request) {
  try {
    const { imageBase64, mediaType } = await request.json();
    const message = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 1024,
      messages: [{
        role: "user",
        content: [
          { type: "image", source: { type: "base64", media_type: mediaType || "image/jpeg", data: imageBase64 } },
          { type: "text", text: `You are a professional dietitian analysing a food photo. The user is on a flex low-carb diet (1810 kcal/day, 180g protein, 90g fat, 45g net carbs).

Respond ONLY with a raw JSON object — no markdown, no backticks:
{"identified":true,"description":"brief description","questions":["question if needed"],"questionOptions":[["opt1","opt2","opt3"]],"foods":[{"name":"food name","emoji":"🍅","calories":0,"protein":0,"fat":0,"carbs":0,"fiber":0,"portionDesc":"e.g. 1 medium tomato 123g","highCarb":false}],"totalCalories":0,"totalProtein":0,"totalFat":0,"totalCarbs":0,"totalFiber":0,"carbWarning":false,"carbWarningMsg":""}

Rules: identified=false if no food visible. Ask 1-2 questions ONLY if portion or key ingredient unclear. highCarb=true if item >15g carbs. carbWarning=true if net carbs >30g.` }
        ]
      }]
    });
    const text = message.content.find(b => b.type === "text")?.text || "";
    const match = text.match(/\{[\s\S]*\}/);
    if (!match) return Response.json({ error: "Parse error" }, { status: 500 });
    return Response.json(JSON.parse(match[0]));
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}
