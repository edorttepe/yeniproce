import Anthropic from "@anthropic-ai/sdk";
const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export async function POST(request) {
  try {
    const { imageBase64, mediaType, answers } = await request.json();
    const message = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 1024,
      messages: [{
        role: "user",
        content: [
          { type: "image", source: { type: "base64", media_type: mediaType || "image/jpeg", data: imageBase64 } },
          { type: "text", text: `Update calorie/macro estimates using these user answers:\n${answers}\n\nRespond ONLY with raw JSON:\n{"foods":[{"name":"","emoji":"","calories":0,"protein":0,"fat":0,"carbs":0,"fiber":0,"portionDesc":"","highCarb":false}],"totalCalories":0,"totalProtein":0,"totalFat":0,"totalCarbs":0,"totalFiber":0,"carbWarning":false,"carbWarningMsg":""}` }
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
