/** path ไฟล์ใน public/ ที่ใช้ได้ทั้งเว็บจริง (/) และโหมด demo (./) */
export const asset = (name) => `${import.meta.env.BASE_URL}${name}`;
