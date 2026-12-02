# 🏸 Badminton Court Booking

เว็บจองสนามแบดมินตัน (กำลังพัฒนา)

## ฟีเจอร์ที่ทำแล้ว
- ดูรายการคอร์ต
- ดูตารางว่างตามวันที่
- จองคอร์ตครั้งละ 1 ชั่วโมง
- ป้องกันการจองเวลาซ้อนกัน

## สิ่งที่จะทำต่อ
- ระบบสมาชิกและล็อกอิน
- ยกเลิกการจอง
- หน้าแอดมิน

## เทคโนโลยี
Next.js, TypeScript, Tailwind CSS, Prisma, PostgreSQL (Neon)

## วิธีรันในเครื่อง
1. `npm install`
2. สร้างไฟล์ `.env` แล้วใส่ `DATABASE_URL`
3. `npx prisma migrate dev`
4. `npx prisma generate`
5. `npm run dev`
