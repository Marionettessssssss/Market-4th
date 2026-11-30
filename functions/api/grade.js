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
        JSON.stringify({ error: "ยังไม่ได้ตั้งค่า GEMINI_API_KEY ใน Cloudflare Pages" }),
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

    const prompt = `ตรวจคำตอบอัตนัยวิชา Marketing in the Disruptive Era แบบกระชับและตรงไปตรงมา
โจทย์: ${questionTh} / ${questionEn}
แนวคำตอบ: ${referenceAnswer}
คำตอบนักศึกษา: ${studentAnswer}

ตอบเป็น JSON เท่านั้น:
{"score":<0-10>,"strengths":"<จุดที่ตอบตรงประเด็น>","improvements":"<จุดที่ควรเสริม>","sampleTip":"<ประโยคสรุปสั้นๆ>"}`;

    const callModel = async (model) => {
      const url = `https://generativelanguage.googleapis.com/v1beta/${model}:generateContent?key=${apiKey}`;
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.2,
            maxOutputTokens: 500,
            responseMimeType: "application/json"
          }
        })
      });
      return res;
    };

    // Single call to primary model (no retry loop)
    let res = await callModel("models/gemini-3.8-flash");

    // If primary model is overloaded (503) or unavailable (404), try gemini-2.5-flash-lite once
    if (!res.ok && (res.status === 503 || res.status === 404)) {
      res = await callModel("models/gemini-2.5-flash-lite");
    }

    if (!res.ok) {
      const errText = await res.text();
      return new Response(
        JSON.stringify({ error: `API (${res.status}): ${errText}` }),
        { status: res.status, headers: corsHeaders }
      );
    }

    const data = await res.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
    const parsed = JSON.parse(rawText);

    return new Response(JSON.stringify(parsed), { status: 200, headers: corsHeaders });
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err.message || "เกิดข้อผิดพลาด" }),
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
