export async function onRequestPost(context) {
  const { request, env } = context;

  const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Content-Type": "application/json; charset=utf-8"
  };

  try {
    const apiKey = env.GEMINI_API_KEY;
    if (!apiKey) {
      return new Response(
        JSON.stringify({ error: "ยังไม่ได้ตั้งค่า GEMINI_API_KEY ใน Cloudflare Pages (Settings > Variables and Secrets)" }),
        { status: 500, headers: corsHeaders }
      );
    }

    const body = await request.json();
    const { questionTh, questionEn, referenceAnswer, studentAnswer } = body;

    if (!studentAnswer || !studentAnswer.trim()) {
      return new Response(
        JSON.stringify({ error: "ไม่พบข้อความคำตอบที่ส่งมาตรวจ" }),
        { status: 400, headers: corsHeaders }
      );
    }

    const prompt = `คุณคืออาจารย์ผู้เชี่ยวชาญวิชา Marketing in the Disruptive Era กำลังตรวจคำตอบอัตนัยของนักศึกษาอย่างเป็นมิตรและสร้างสรรค์
โจทย์ (TH): ${questionTh}
โจทย์ (EN): ${questionEn}
แนวคำตอบอ้างอิง: ${referenceAnswer}
คำตอบของนักศึกษา: ${studentAnswer}

จงประเมินคำตอบของนักศึกษาเทียบกับแนวคำตอบอ้างอิง (นักศึกษาสามารถตอบเป็นภาษาไทย ภาษาอังกฤษ หรือผสมกันก็ได้ หากตอบได้ตรงประเด็นและมีเหตุผลแม้ไม่เหมือนเฉลยทุกคำ ให้คะแนนตามความเข้าใจจริง)
ตอบกลับเป็น JSON เท่านั้น ตามโครงสร้างนี้:
{
  "score": <ตัวเลขจำนวนเต็ม 0 ถึง 10>,
  "strengths": "<อธิบายจุดที่นักศึกษาตอบได้ดีและตรงประเด็นเป็นภาษาไทย กระชับ อ่านง่าย>",
  "improvements": "<แนะนำประเด็นสำคัญที่ยังขาดหรือควรเสริมเพื่อให้ได้คะแนนเต็มเป็นภาษาไทย>",
  "sampleTip": "<ตัวอย่างแนวทางการเขียนสรุปสั้นๆ ที่กระชับและได้ใจความ>"
}`;

    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

    const geminiRes = await fetch(geminiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.3,
          responseMimeType: "application/json"
        }
      })
    });

    if (!geminiRes.ok) {
      const errText = await geminiRes.text();
      return new Response(
        JSON.stringify({ error: `Gemini API Error (${geminiRes.status}): ${errText}` }),
        { status: 502, headers: corsHeaders }
      );
    }

    const geminiData = await geminiRes.json();
    const rawText = geminiData?.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
    const parsed = JSON.parse(rawText);

    return new Response(JSON.stringify(parsed), { status: 200, headers: corsHeaders });
  } catch (err) {
    return new Response(
      JSON.stringify({ error: `เกิดข้อผิดพลาดในการประมวลผล: ${err.message}` }),
      { status: 500, headers: corsHeaders }
    );
  }
}

export async function onRequestOptions() {
  return new Response(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    }
  });
}
