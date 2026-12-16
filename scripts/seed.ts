import { hashPassword } from '@/lib/auth'
import { db } from '@/lib/db'

const MIN_PASSWORD_LENGTH = 12

function readAdminConfig() {
  const email = (process.env.SEED_ADMIN_EMAIL || 'admin@asc.local').trim().toLowerCase()
  const password = process.env.SEED_ADMIN_PASSWORD || ''
  if (!password) {
    throw new Error('กรุณาตั้ง SEED_ADMIN_PASSWORD ใน .env ก่อนรัน seed (สร้างด้วย: openssl rand -base64 24)')
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    throw new Error(`SEED_ADMIN_PASSWORD ต้องยาวอย่างน้อย ${MIN_PASSWORD_LENGTH} ตัวอักษร`)
  }
  return { email, password }
}

async function main() {
  const { email, password } = readAdminConfig()
  const existing = await db.user.findUnique({ where: { email } })
  if (!existing) {
    await db.user.create({
      data: {
        email,
        name: 'ผู้ดูแลระบบ ASC',
        password: hashPassword(password),
        role: 'admin',
      },
    })
    // ไม่พิมพ์รหัสผ่านออก log
    console.log('✔ สร้างผู้ดูแลระบบเริ่มต้น:', email)
  } else {
    console.log('• ผู้ดูแลระบบมีอยู่แล้ว:', email)
  }
}

main()
  .catch((e) => {
    console.error(e instanceof Error ? e.message : e)
    process.exit(1)
  })
  .finally(() => db.$disconnect())
