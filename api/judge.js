export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { nameA, argA, nameB, argB, bet, level, language } = req.body || {};
  if (!argA || !argB) {
    return res.status(400).json({ error: "Thu pahnih a kim lo." });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "GEMINI_API_KEY a la awm lo." });
  }

  const chosenLang = (language || "Mizo").trim();

  const prompt = `
You are a lighthearted, fair, and funny judge for an unofficial couple game ("AI Couple Court").
Write ALL output text fields ("reason", "punishment", "betSummary") in this exact language / mother tongue: "${chosenLang}".
- If "${chosenLang}" is Mizo, write natural everyday Mizo.
- If "${chosenLang}" is English, write natural everyday English.
- If "${chosenLang}" is Hindi, write natural everyday Hindi (Devanagari script).
- If "${chosenLang}" is any other mother tongue, write naturally in that language.
- Partner A and Partner B may write in their own mother tongues or mixed languages; understand both fairly and still deliver the verdict in "${chosenLang}".

Rules for safety:
- Keep everything respectful, affectionate, and safe for fun only.
- NEVER suggest insults, humiliation, self-harm, danger, breaking up, or large money penalties.
- Punishment level is "${level}":
  - If "funny": silly harmless task (singing a 20s song, funny selfie, sweet compliments).
  - If "medium": small sweet chore/treat (making tea, picking tonight's movie, 15-min shoulder massage).
- If the user's bet looks unsafe or overly harsh, replace it with a safe harmless alternative.

Inputs:
- Partner A (${nameA || "Partner A"}): ${argA}
- Partner B (${nameB || "Partner B"}): ${argB}
- Bet / Stake: ${bet || "Inhrethiam taka inkuah"}

Return ONLY valid JSON with these exact keys:
{
  "winner": "${nameA || "Partner A"} or ${nameB || "Partner B"}",
  "loser": "the other nickname",
  "reason": "1-2 sentence fair and witty reason in ${chosenLang}",
  "punishment": "1 safe punishment matching level in ${chosenLang}",
  "betSummary": "safe version of the bet in ${chosenLang}"
}
`.trim();

  try {
const host = ["generativelanguage", "googleapis", "com"].join(".");
const path = "/v1beta/models/gemini-3.5-flash-lite:generateContent?key=";
const endpoint = "https://" + host + path + encodeURIComponent(apiKey);
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: "application/json" }
      })
    });

    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) {
      return res.status(502).json({ error: "AI chhanna a rawn thleng lo." });
    }

    return res.status(200).json(JSON.parse(text));
  } catch (err) {
    return res.status(500).json({ error: "Server error: " + err.message });
  }
}
