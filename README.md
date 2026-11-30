# Marketing in the Disruptive Era — Interactive Study Guide

เว็บสรุปเนื้อหา 2 ภาษา (EN–TH) คลังคำศัพท์ Flashcards และแบบฝึกหัดอัตนัย 50 ข้อ พร้อมระบบตรวจคำตอบด้วย Gemini AI แบบเรียลไทม์

## โครงสร้างไฟล์ (สำคัญมาก ห้ามเปลี่ยนชื่อโฟลเดอร์ `functions`)
```text
├── index.html               # หน้าเว็บหลัก (สรุปเนื้อหา + คลังศัพท์ + แบบฝึกหัด 50 ข้อ)
├── functions/
│   └── api/
│       └── grade.js         # Cloudflare Pages Function สำหรับเรียก Gemini API แบบซ่อน Key
└── README.md
```

## วิธีนำขึ้น GitHub และ Cloudflare Pages
1. แตกไฟล์ `.zip` นี้ แล้วอัปโหลดไฟล์ทั้งหมด (`index.html`, โฟลเดอร์ `functions`, `README.md`) ขึ้น **GitHub Repository** ของคุณ
2. เข้าสู่ระบบ **Cloudflare Dashboard** -> ไปที่ **Workers & Pages** -> **Create** -> **Pages** -> **Connect to Git** เลือก Repository ที่สร้างไว้
3. ในหน้าตั้งค่า Build settings:
   - **Framework preset:** `None`
   - **Build command:** (เว้นว่างไว้)
   - **Build output directory:** `/` (หรือเว้นว่างไว้)
   - กด **Save and Deploy**
4. ใส่รหัส Gemini API Key แบบปลอดภัย:
   - ไปที่โปรเจกต์บน Cloudflare -> แท็บ **Settings** -> **Variables and Secrets**
   - กด **Add** -> เลือก Type เป็น **Secret**
   - **Variable name:** `GEMINI_API_KEY`
   - **Value:** วางรหัส Key (`AIzaSy...`) จาก Google AI Studio แล้วกด **Save**
5. ไปที่แท็บ **Deployments** กดปุ่มจุดสามจุดด้านหลังสุดแล้วเลือก **Retry deployment** เพื่อให้ระบบเริ่มใช้งาน API Key ได้ทันที
